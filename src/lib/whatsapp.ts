export const WHATSAPP_NUMBER = "5585989566008";
export const WHATSAPP_DEFAULT_MSG = "Olá, gostaria de informações sobre matrícula no Colégio PJR.";
export const LOCATION_MESSAGE =
  "Olá! Poderiam me enviar a localização do Colégio PJR e os horários de visita?";

export function whatsappLink(message: string = WHATSAPP_DEFAULT_MSG) {
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
}
