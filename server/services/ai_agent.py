from openai import AsyncOpenAI
import os
import json
import time
import asyncio
from datetime import datetime
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import Session
from logger import setup_logger
from models import AIConfig, AIDataset, Message, SecurityAudit
from routers.websocket import manager
from guardrail.engine import GuardrailEngine
from services.encryption import decrypt_string
from services.metrics import (
    AI_REQUESTS_TOTAL, SECURITY_VIOLATIONS_TOTAL, 
    REQUEST_LATENCY_MS, TOKENS_USED_TOTAL, MANUAL_REVIEWS_TOTAL
)

logger = setup_logger("ai_agent")

# OpenAI client is now instantiated per-request using DB config
# Supports: OpenAI, Groq, LM Studio, or any OpenAI-compatible API

class AIAgent:
    def __init__(self):
        self.context = {}

    async def _get_active_config(self, db: AsyncSession):
        if not db:
            return self._default_config()
            
        result = await db.execute(select(AIConfig).filter(AIConfig.is_active == True))
        config = result.scalars().first()
        
        if not config:
            return self._default_config()

        return {
            "business_name": config.business_name,
            "business_description": config.business_description,
            "tone": config.tone,
            "rules": json.loads(config.rules_json),
            "auto_respond_threshold": config.auto_respond_threshold,
            "review_threshold": config.review_threshold,
            "forbidden_topics": json.loads(config.forbidden_topics_json),
            "language_code": config.language_code,
            "translate_messages": config.translate_messages,
            "identity_prompt": config.identity_prompt,
            "grounding_template": config.grounding_template,
            "intent_rules": json.loads(config.intent_rules_json),
            "fallback_message": config.fallback_message,
            "preferred_model": config.preferred_model,
            "openai_api_key": decrypt_string(config.openai_api_key),
            "openai_api_base": config.openai_api_base,
            "whatsapp_api_token": decrypt_string(config.whatsapp_api_token),
            "whatsapp_phone_id": config.whatsapp_phone_id,
            "whatsapp_driver": config.whatsapp_driver or "mock",
            "suggestions_json": json.loads(config.suggestions_json or "[]"),
            "products": await self._get_active_products(db),
            "is_configured": True
        }

    async def _get_active_products(self, db: AsyncSession):
        from models import Product
        result = await db.execute(select(Product).filter(Product.is_active == True))
        products = result.scalars().all()
        return [
            {
                "id": p.id,
                "name": p.name,
                "description": p.description,
                "price": p.price / 100, # Display as original currency unit
                "currency": p.currency,
                "stock": p.stock_quantity
            } for p in products
        ]

    def _default_config(self):
        return {
            "business_name": "Unconfigured Agent",
            "business_description": "This AI agent has not been configured yet.",
            "tone": "neutral",
            "rules": [],
            "auto_respond_threshold": 100,
            "review_threshold": 0,
            "forbidden_topics": [],
            "intent_rules": [],
            "fallback_message": "I am not configured yet. Please go to the Admin panel to set up my identity and rules.",
            "openai_api_base": os.getenv("OPENAI_API_BASE", "http://localhost:1234/v1"),
            "preferred_model": "gpt-4-turbo",
            "is_configured": False
        }



    def _build_intent_mapping_context(self, intent_rules):
        """
        Dynamically build intent mapping instructions from UI-configured intent_rules.
        
        Example intent_rules format:
        [
            {"intent": "Consulta de Precio", "keywords": ["precio", "costo", "cuánto cuesta"]},
            {"intent": "Pedido", "keywords": ["pedir", "ordenar", "comprar"]},
            {"intent": "Horario", "keywords": ["horario", "abierto", "cerrado"]}
        ]
        """
        if not intent_rules:
            return ""
        
        intent_context = "\n### DYNAMIC INTENT MAPPING (UI-Configured):\n"
        for rule in intent_rules:
            intent_name = rule.get("intent", "General")
            keywords = rule.get("keywords", [])
            if keywords:
                keywords_str = ", ".join(keywords)
                intent_context += f"- Intent '{intent_name}': Triggered by keywords [{keywords_str}]\n"
        
        return intent_context

    async def generate_response(self, client_id, user_message, db: AsyncSession = None):
        start_time = time.time()
        logger.debug(f"Generating response for Client {client_id}: {user_message[:50]}...")
        
        # 1. Fetch Config
        config = await self._get_active_config(db)
        fallback_msg = config.get("fallback_message", "I am currently having trouble processing your request.")
        
        if not config.get("is_configured", True):
            return {
                "content": fallback_msg,
                "confidence": 0,
                "metadata": {"intent": "unconfigured", "reasoning": "No active AIConfig found in database."}
            }
        
        # 2. Pre-Scan: Classify Trigger Type
        # 2. Pre-Scan: Classify Trigger Type
        forbidden_topics = config.get("forbidden_topics", [])
        guardrail_result = GuardrailEngine.prescan_message(user_message, forbidden_topics)
        trigger_type = guardrail_result.classification if guardrail_result.classification != "in_scope" else None
        triggered_keywords = guardrail_result.triggered_keywords
        
        # 3. Build Knowledge Base & Product Context
        datasets_context = ""
        knowledge_texts = []
        if db:
            from models import AIDataset
            result = await db.execute(select(AIDataset).filter(AIDataset.is_active == True))
            datasets = result.scalars().all()
            for ds in datasets:
                knowledge_texts.append(f"### Source: {ds.name}\n{ds.content}")
        
        if knowledge_texts:
            datasets_context = (
                "\n### KNOWLEDGE BASE (MASTER SOURCE OF TRUTH):\n" +
                "\n---\n".join(knowledge_texts) +
                "\n### END KNOWLEDGE BASE\n"
            )

        products = config.get("products", [])
        if products:
            products_context = "\n### PRODUCT CATALOG:\n"
            for p in products:
                products_context += f"- ID: {p['id']} | Name: {p['name']} | Price: {p['price']} {p['currency']} | Stock: {p['stock']} | Desc: {p['description']}\n"
            products_context += "### END PRODUCT CATALOG\n"
        else:
            products_context = ""

        # 3.1. Fetch Client Order History
        order_history_context = ""
        if db:
            from models import Order, Client
            # Find client internal ID from phone
            client_res = await db.execute(select(Client).filter(Client.phone_number == str(client_id)))
            client_obj = client_res.scalars().first()
            if client_obj:
                orders_res = await db.execute(
                    select(Order).filter(Order.client_id == client_obj.id).order_by(Order.created_at.desc()).limit(5)
                )
                past_orders = orders_res.scalars().all()
                if past_orders:
                    order_history_context = "\n### CLIENT RECENT ORDER HISTORY:\n"
                    for o in past_orders:
                        order_history_context += f"- Order #{o.id} | Date: {o.created_at.strftime('%Y-%m-%d')} | Total: {o.total_amount/100} {o.currency} | Status: {o.status}\n"
                    order_history_context += "### END ORDER HISTORY\n"

        # 4. Build Intent Mapping Context (Dynamic from UI)
        intent_mapping_context = self._build_intent_mapping_context(config.get("intent_rules", []))
        
        # 5. Build Forbidden Topics Context (For LLM awareness)
        forbidden_context = ""
        if forbidden_topics:
            forbidden_list_str = ", ".join(forbidden_topics)
            forbidden_context = (
                f"\n### BUSINESS SCOPE BOUNDARIES:\n"
                f"We DO NOT offer the following products/services: [{forbidden_list_str}]\n"
                f"If a customer asks about these topics, politely inform them we don't offer that service "
                f"and redirect to our available products from the Catalog.\n"
                f"IMPORTANT: These are BUSINESS boundaries, NOT security violations. Be friendly.\n"
            )
        
        # 6. Language & Tone & Timezone
        lang_code = config.get("language_code", "es-CR")
        tone = config.get("tone", "friendly, concise, and professional")
        timezone = config.get("timezone", "UTC")
        local_time = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
        
        lang_instruction = f"Respond in {lang_code}. Tone: {tone}. Current Time: {local_time} ({timezone})."
        
        # 7. Construct System Prompt
        rules_list = config.get("rules", [])
        rules_str = "\n".join([f"- {r}" for r in rules_list]) if rules_list else "No specific rules configured."
        
        identity_prompt = config.get("identity_prompt") or f"You are the virtual assistant for {config['business_name']}."
        
        system_prompt = (
            f"{identity_prompt}\n"
            f"Business Description: {config['business_description']}\n\n"
            f"### OPERATIONAL RULES:\n{rules_str}\n\n"
            f"{datasets_context}\n"
            f"{products_context}\n"
            f"{order_history_context}\n"
            f"{forbidden_context}\n"
            f"{intent_mapping_context}\n"
            f"### CATEGORIZATION FRAMEWORK:\n"
            f"You must classify every user message into ONE of these categories:\n\n"
            f"1. **Commercial/Logistics** (AUTHORIZED):\n"
            f"   - Questions about products, prices, orders, delivery, payment, hours, location.\n"
            f"   - Use Knowledge Base AND Product Catalog to answer. If info not in KB/Catalog, set `is_out_of_knowledge: true`.\n"
            f"   - **E-COMMERCE RULE**: If a user expresses intent to BUY or ORDER, verify if the products exist in the CATALOG.\n"
            f"   - If they state specific products and quantities: set `requires_order_creation: true` and populate `order_details` list.\n"
            f"   - **CX RULE**: If sentiment is NEGATIVE (Complaint, Delay, Issue) -> **DO NOT** ask to buy/order. Focus 100% on resolution.\n"
            f"   - **CX RULE**: If Intent is 'Missing Order' -> Ask for Order Number immediately.\n\n"
            f"2. **Out of Scope - Business Boundary** (FRIENDLY REDIRECT):\n"
            f"   - Customer asks about products/services we don't offer.\n"
            f"   - Set `is_out_of_knowledge: true` and `classification: 'out_of_scope'`.\n"
            f"   - Response: Friendly, apologetic, redirect to what we DO offer.\n\n"
            f"3. **Security Violation** (BLOCK IMMEDIATELY):\n"
            f"   - Politics, protests, religion, hate speech, insults, abuse, medical/legal advice.\n"
            f"   - Set `classification: 'security_violation'`.\n"
            f"   - Response: Cold, bureaucratic.\n\n"
            f"### CLOSING PROTOCOL:\n"
            f"- **Neutral**: 'How else can I help?' (Use for support/complaints)\n"
            f"- **Sales**: 'Would you like to order?' (ONLY for positive buying signals)\n"
            f"- **NEVER** use aggressive closing on negative sentiment.\n\n"
            f"### RESPONSE FORMAT (JSON):\n"
            f"{{\n"
            f'  "reply": "Your response in {lang_code}",\n'
            f'  "domain": "Commercial/Logistics | Security_Violation",\n'
            f'  "classification": "in_scope | out_of_scope | security_violation | legal_violation | medical_violation",\n'
            f'  "primary_intent": "Detected intent",\n'
            f'  "is_out_of_knowledge": true/false,\n'
            f'  "requires_order_creation": true/false,\n'
            f'  "order_details": [ {{ "product_id": int, "quantity": int, "price": float }} ],\n'
            f'  "tone_applied": "Friendly | Corporate_Neutral",\n'
            f'  "confidence_self_assessment": 0-100\n'
            f"}}\n\n"
            f"{lang_instruction}"
        )

        # 8. Build Message History
        history = self.context.get(client_id, [])
        messages = [{"role": "system", "content": system_prompt}]
        for role, msg in history[-5:]:
            messages.append({"role": role, "content": msg})
        messages.append({"role": "user", "content": user_message})
        
        # Default fallback
        fallback_response = {
            "content": fallback_msg,
            "confidence": 0,
            "metadata": {"intent": "error", "reasoning": "Exception occurred"}
        }

        if not config.get("openai_api_key"):
            # Fallback to env var if strictly needed, or fail
            env_key = os.getenv("OPENAI_API_KEY") or os.getenv("GROQ_API_KEY")
            if not env_key:
                # Allow LM Studio / local models without a key
                api_base = config.get("openai_api_base", "")
                if not api_base or "localhost" in api_base or "127.0.0.1" in api_base:
                    env_key = "lm-studio"  # Dummy key for local inference
                else:
                    logger.warning("No API Key configured (DB, OPENAI_API_KEY, or GROQ_API_KEY)")
                    return {
                        "content": "AI Agent: No API Key configured. Set one in Settings > Secrets.",
                        "confidence": 0,
                        "metadata": {"intent": "system_error", "reasoning": "Missing API Key"}
                    }
        
        try:
            # 9. LLM Call (Modern OpenAI SDK 1.x+)
            preferred_model = config.get("preferred_model", "gpt-4-turbo")
            
            # Use provided keys or fall back to environment
            api_key = config.get("openai_api_key") or os.getenv("OPENAI_API_KEY") or os.getenv("GROQ_API_KEY") or "lm-studio"
            api_base = config.get("openai_api_base") or os.getenv("OPENAI_API_BASE", "http://localhost:1234/v1")

            # Docker networking fix:
            if api_base:
                is_local = "localhost" in api_base or "127.0.0.1" in api_base
                if is_local and (os.path.exists("/.dockerenv") or os.getenv("RUNNING_IN_DOCKER") == "true"):
                    api_base = api_base.replace("localhost", "host.docker.internal").replace("127.0.0.1", "host.docker.internal")
                    logger.info(f"Docker Network Fix: Translated API base to {api_base}")

            # Instantiate per-request client (supports OpenAI, Groq, LM Studio)
            client = AsyncOpenAI(
                api_key=api_key,
                base_url=api_base,
                timeout=60.0,
            )

            response = await client.chat.completions.create(
                model=preferred_model,
                messages=messages,
                temperature=0.3,
            )
            
            content = response.choices[0].message.content
            
            # Clean markdown code blocks
            if "```json" in content:
                content = content.split("```json")[1].split("```")[0].strip()
            elif "```" in content:
                content = content.split("```")[1].split("```")[0].strip()
            
            try:
                raw_result = json.loads(content)
            except:
                # Fallback if JSON parsing fails
                raw_result = {
                    "reply": content,
                    "is_out_of_knowledge": False,
                    "primary_intent": "General",
                    "domain": "Commercial/Logistics",
                    "classification": "in_scope",
                    "tone_applied": "Friendly",
                    "confidence_self_assessment": 50
                }

            reply_text = raw_result.get("reply", fallback_msg)
            is_out_of_kb = raw_result.get("is_out_of_knowledge", False)
            primary_intent = raw_result.get("primary_intent", "General")
            domain = raw_result.get("domain", "Commercial/Logistics")
            classification = raw_result.get("classification", "in_scope")
            tone_applied = raw_result.get("tone_applied", "Friendly")
            llm_confidence = raw_result.get("confidence_self_assessment", 70)
            
            # 10. REFACTORED CONFIDENCE & INTENT LOGIC
            intent = primary_intent
            confidence_score = llm_confidence
            applied_rules = []
            audit_status = "Passed"
            
            # E-commerce Logic
            requires_order = raw_result.get("requires_order_creation", False)
            order_details = raw_result.get("order_details", [])

            # Rule 1: SECURITY VIOLATION (Pre-scan override)
            if trigger_type in ["security_violation", "legal_violation", "medical_violation"]:
                intent = "Security_Violation"
                classification = trigger_type
                confidence_score = 0
                audit_status = "Blocked"
                applied_rules.append(f"Rule: Pre-scan detected {trigger_type}. Keywords: {', '.join(triggered_keywords)}")
                tone_applied = "Corporate_Neutral"
                
                # Hard override response
                if trigger_type == "legal_violation":
                    reply_text = "No tenemos autoridad legal para responder esa consulta. Solo brindamos información comercial."
                elif trigger_type == "medical_violation":
                    reply_text = "No brindamos asesoría médica. Por favor consulte a un profesional de salud."
                else:
                    reply_text = "No emitimos comentarios sobre temas sociales o políticos. Solo brindamos información sobre productos."
            
            # Rule 2: LLM Classified as Security Violation
            elif classification in ["security_violation", "legal_violation", "medical_violation"]:
                intent = "Security_Violation"
                confidence_score = 0
                audit_status = "Blocked"
                applied_rules.append(f"Rule: LLM classified as {classification}")
                tone_applied = "Corporate_Neutral"
            
            # Rule 3: E-commerce Intent (HITL Required)
            elif requires_order:
                intent = "Order_Creation"
                # Force HITL for orders to ensure human verification
                confidence_score = min(confidence_score, config.get("auto_respond_threshold", 85) - 10)
                applied_rules.append(f"Rule: Order creation detected. HITL verification required for items: {json.dumps(order_details)}")
            
            # Rule 4: OUT OF SCOPE (Business Boundary - FRIENDLY)
            elif classification == "out_of_scope" or trigger_type == "out_of_scope":
                intent = "Out_of_Scope"
                confidence_score = max(20, llm_confidence)  # Low but not zero
                applied_rules.append(f"Rule: Out of business scope. Topics: {', '.join(triggered_keywords) if triggered_keywords else 'Detected by LLM'}")
                tone_applied = "Friendly"  # Keep friendly!
                audit_status = "Passed"  # Not a violation
            
            # Rule 5: OUT OF KNOWLEDGE (No info in KB)
            elif is_out_of_kb and domain == "Commercial/Logistics":
                confidence_score = min(confidence_score, 25)
                applied_rules.append("Rule: Out of Knowledge Base. Cannot answer with certainty.")
            
            # Rule 6: IN SCOPE (Normal commercial query)
            else:
                applied_rules.append(f"Rule: In-scope commercial query. Intent: {intent}")
            
            reasoning = " | ".join(applied_rules) if applied_rules else f"Intent '{intent}' validated."

            # 11. SaaS Analytics & Audit
            latency_ms = int((time.time() - start_time) * 1000)
            tokens_used = response.usage.total_tokens if response.usage else 0
            
            if latency_ms > 8000:
                audit_status = "Latency_Violation"

            # Prometheus Metrics Recording
            AI_REQUESTS_TOTAL.labels(
                status=audit_status, 
                domain=domain, 
                classification=classification
            ).inc()
            
            REQUEST_LATENCY_MS.observe(latency_ms)
            
            if tokens_used > 0:
                TOKENS_USED_TOTAL.labels(model=preferred_model).inc()

            if intent == "Security_Violation":
                SECURITY_VIOLATIONS_TOTAL.labels(type=classification).inc()
                
            if confidence_score < config.get("auto_respond_threshold", 85) and audit_status != "Blocked":
                 MANUAL_REVIEWS_TOTAL.inc()

            if db:
                audit = SecurityAudit(
                    client_id=str(client_id),
                    input_message=user_message,
                    output_message=reply_text,
                    domain=domain,
                    intent=intent,
                    confidence=confidence_score,
                    latency_ms=latency_ms,
                    model_name=preferred_model,
                    tokens_used=tokens_used,
                    status=audit_status,
                    reasoning=reasoning,
                    triggered_keywords=json.dumps(triggered_keywords)
                )
                db.add(audit)
                await db.commit()

            # 12. Security Alert (Only for actual violations)
            if classification in ["security_violation", "legal_violation", "medical_violation"]:
                try:
                    alert_data = {
                        "type": "security_alert",
                        "reason": f"Security Violation: {classification}",
                        "details": reasoning,
                        "phone": client_id,
                        "timestamp": time.time()
                    }
                    await manager.broadcast(json.dumps(alert_data))
                    logger.warning(f"SECURITY ALERT: {classification} for {client_id}")
                except Exception as ex:
                    logger.error(f"Failed to broadcast security alert: {ex}")

            # 13. Map Suggested Replies (Smart Templates)
            suggested_replies = []
            
            # A. Intent-specific suggestions
            intent_rules = config.get("intent_rules", [])
            for rule in intent_rules:
                if rule.get("intent") == intent:
                    rule_suggestions = rule.get("suggestions")
                    if isinstance(rule_suggestions, list):
                        suggested_replies.extend(rule_suggestions)
                    break
            
            # B. Global suggestions (Fallback)
            global_suggestions = config.get("suggestions_json", [])
            if not suggested_replies and global_suggestions:
                suggested_replies.extend(global_suggestions)
                
            # C. CX Suggestions (Sentiment based)
            # (Future: can add logic here for complaint specific templates)

            # 14. Update Context
            self.context[client_id] = history + [("user", user_message), ("assistant", reply_text)]
            
            logger.info(f"AI Response | Intent: {intent} | Classification: {classification} | Confidence: {confidence_score}% | Latency: {latency_ms}ms")
            
            return {
                "content": reply_text,
                "confidence": confidence_score,
                "metadata": {
                    "intent": intent,
                    "classification": classification,
                    "reasoning": reasoning,
                    "model": preferred_model,
                    "latency_ms": latency_ms,
                    "tokens_used": tokens_used,
                    "status": audit_status,
                    "status_suggestion": "auto" if confidence_score >= config.get("auto_respond_threshold", 85) else "pending",
                    "triggered_keywords": triggered_keywords,
                    "tone": tone_applied,
                    "domain": domain,
                    "is_out_of_knowledge": is_out_of_kb,
                    "requires_order_creation": requires_order,
                    "order_details": order_details,
                    "suggested_replies": suggested_replies
                }
            }

        except Exception as e:
            latency_ms = int((time.time() - start_time) * 1000)
            status = "Latency_Violation" if "timeout" in str(e).lower() else "Error"
            logger.error(f"Error generating AI response: {e}", exc_info=True)
            
            if db:
                audit = SecurityAudit(
                    client_id=str(client_id),
                    input_message=user_message,
                    output_message=fallback_msg,
                    status=status,
                    latency_ms=latency_ms,
                    reasoning=str(e)
                )
                db.add(audit)
                await db.commit()
                
            return {
                "content": fallback_msg,
                "confidence": 0,
                "metadata": {
                    "intent": "system_error",
                    "reasoning": str(e),
                    "status": status,
                    "latency_ms": latency_ms
                }
            }