export const WHATSAPP_NUMBER = "5585989566008";
export const WHATSAPP_DEFAULT_MSG =
  "Olá, gostaria de informações sobre matrícula no Colégio PJR.";

export function whatsappLink(message: string = WHATSAPP_DEFAULT_MSG) {
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
}
