import { useState } from "react";
import { Send } from "lucide-react";
import { useTranslation } from "react-i18next";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
    DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

interface SimulateWebhookModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSimulate: (phone: string, message: string) => Promise<void>;
}

export default function SimulateWebhookModal({ isOpen, onClose, onSimulate }: SimulateWebhookModalProps) {
    const { t } = useTranslation();
    const [phone, setPhone] = useState("");
    const [message, setMessage] = useState("");
    const [loading, setLoading] = useState(false);

    async function handleSubmit(e: React.FormEvent) {
        e.preventDefault();
        if (!phone.trim() || !message.trim()) return;

        setLoading(true);
        await onSimulate(phone, message);
        setLoading(false);
        setPhone("");
        setMessage("");
        onClose();
    }

    return (
        <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
            <DialogContent className="sm:max-w-[425px] border-border bg-background shadow-2xl">
                <DialogHeader>
                    <DialogTitle className="text-xl font-bold tracking-tight">
                        {t('simulate.title')}
                    </DialogTitle>
                    <DialogDescription className="text-muted-foreground">
                        {t('simulate.desc')}
                    </DialogDescription>
                </DialogHeader>

                <form onSubmit={handleSubmit} className="space-y-6 py-4">
                    <div className="space-y-2">
                        <Label htmlFor="phone" className="text-[11px] font-bold uppercase tracking-widest text-muted-foreground">
                            {t('simulate.field_name')}
                        </Label>
                        <Input
                            id="phone"
                            value={phone}
                            onChange={(e: React.ChangeEvent<HTMLInputElement>) => setPhone(e.target.value)}
                            placeholder={t('simulate.placeholder_phone')}
                            className="bg-muted/30 border-border focus:ring-1 focus:ring-primary"
                            autoFocus
                        />
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="message" className="text-[11px] font-bold uppercase tracking-widest text-muted-foreground">
                            {t('simulate.field_msg')}
                        </Label>
                        <Textarea
                            id="message"
                            value={message}
                            onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => setMessage(e.target.value)}
                            placeholder={t('simulate.placeholder_msg')}
                            className="min-h-[120px] bg-muted/30 border-border focus:ring-1 focus:ring-primary resize-none"
                        />

                    </div>

                    <DialogFooter>
                        <Button
                            type="submit"
                            disabled={loading}
                            className="w-full h-11 font-bold shadow-lg shadow-primary/20"
                        >
                            {loading ? t('simulate.sending') : (
                                <>
                                    <Send className="w-4 h-4 mr-2" /> {t('simulate.send')}
                                </>
                            )}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}
