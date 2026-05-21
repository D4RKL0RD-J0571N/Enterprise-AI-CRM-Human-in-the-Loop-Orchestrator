import asyncio
import json
from database import AsyncSessionLocal, engine, Base
from models import AIConfig, Client, Conversation, Product

async def seed_carblock():
    async with AsyncSessionLocal() as db:
        from sqlalchemy import select, delete
        
        # 1. Clear existing config and products for a clean demo state
        print("Cleaning up old demo data...")
        await db.execute(delete(AIConfig))
        await db.execute(delete(Product))
        await db.commit()

        # 2. CarBlock AI Config
        print("Seeding CarBlock CR Config...")
        carblock_config = AIConfig(
            business_name="CarBlock CR",
            business_description="Distribuidor de aromas premium y accesorios de limpieza para vehículos. Enfocados en brindar una experiencia de lujo a cada conductor.",
            tone="Elegante, premium y servicial",
            rules_json=json.dumps([
                "Mantener siempre un tono sofisticado y exclusivo.",
                "Enfocarse en la experiencia sensorial de los aromas.",
                "Si el cliente pregunta por limpieza profunda, recomendar las CarBlock Wipes.",
                "Ofrecer envío a todo Costa Rica."
            ]),
            identity_prompt="Eres el concierge virtual de CarBlock CR. Tu misión es ayudar a los clientes a elegir el aroma perfecto para su vehículo y facilitar el proceso de compra de nuestros productos premium. Responde siempre con un tono sofisticado y usa un lenguaje que evoque lujo y limpieza.",
            forbidden_topics_json=json.dumps(["reparaciones mecánicas", "pintura", "repuestos", "política", "religión"]),
            language_code="es-CR",
            is_active=True,
            primary_color="#F29422", # Vibrant CarBlock Orange
            ui_density="comfortable",
            fallback_message="Lo lamento, en este momento estoy experimentando dificultades técnicas para procesar su solicitud. Por favor, intente de nuevo en unos minutos o contáctenos directamente."
        )
        db.add(carblock_config)
        
        # 3. CarBlock Products
        print("Seeding CarBlock Products...")
        products = [
            Product(
                name="CarBlock Perfume (Signature)",
                description="Nuestra fragancia insignia diseñada para evocar la sensación de un vehículo nuevo y lujoso. Larga duración y aroma premium.",
                price=13500, # In cents -> 13,500 CRC
                currency="CRC",
                stock_quantity=150,
                is_active=True
            ),
            Product(
                name="CarBlock Premium Wipes",
                description="Toallitas de limpieza profunda impregnadas con nuestra fragancia CarBlock. Limpian y aromatizan en un solo paso.",
                price=8500, # In cents -> 8,500 CRC
                currency="CRC",
                stock_quantity=300,
                is_active=True
            )
        ]
        for p in products:
            db.add(p)

        # 4. Sample Client & Conversation for Demo
        print("Ensuring demo client exists...")
        res = await db.execute(select(Client).filter(Client.phone_number == "50688887777"))
        client = res.scalars().first()
        if not client:
            client = Client(name="Jostin (Demo)", phone_number="50688887777")
            db.add(client)
            await db.flush()
        
        res = await db.execute(select(Conversation).filter(Conversation.client_id == client.id))
        conv = res.scalars().first()
        if not conv:
            conv = Conversation(client_id=client.id, channel="whatsapp", is_active=True)
            db.add(conv)

        await db.commit()
        print("CarBlock CR Demo Seeding Completed!")
        print("   - Business: CarBlock CR")
        print("   - Products: Perfume & Wipes")
        print("   - Language: es-CR")
        print("   - Theme: Premium Black")

if __name__ == "__main__":
    asyncio.run(seed_carblock())
