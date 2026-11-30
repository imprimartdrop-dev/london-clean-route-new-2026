/** Transactional message templates only. No transport, external calls or secrets. */
export type NoticeType = "requested"|"confirmed"|"reminder"|"completed"|"paid"|"payment_failed"|"cancelled";
export type NoticeData = { reference:string; date:string; totalPence:number; locale:"en"|"pt"; eventId:string };
export function bookingNotice(type:NoticeType,data:NoticeData){
  if(!/^[A-Za-z0-9-]{1,50}$/.test(data.reference)||!/^[A-Za-z0-9-]{1,80}$/.test(data.eventId)||!/^\d{4}-\d{2}-\d{2}$/.test(data.date)||!Number.isSafeInteger(data.totalPence)||data.totalPence<0)throw new Error("invalid_notice");
  const en=data.locale==="en";
  const price=new Intl.NumberFormat("en-GB",{style:"currency",currency:"GBP"}).format(data.totalPence/100);
  const messages:Record<NoticeType,[string,string]> = {
    requested:en?["We've received your cleaning request","Your request is awaiting confirmation. No payment has been collected."]:["Recebemos seu pedido de limpeza","Seu pedido aguarda confirmação. Nenhum pagamento foi realizado."],
    confirmed:en?["Your cleaning is confirmed","Your cleaning has been confirmed. Check your account for your appointment details."]:["Sua limpeza está confirmada","Consulte sua conta para ver os detalhes do agendamento."],
    reminder:en?["Your cleaning reminder","Your cleaning is scheduled for the date below."]:["Lembrete de limpeza","Sua limpeza está agendada para a data abaixo."],
    completed:en?["Your cleaning is complete","Your cleaner has marked the service complete. Check your account for payment status."]:["Sua limpeza foi concluída","Consulte sua conta para verificar a situação do pagamento."],
    paid:en?["Your cleaning payment receipt","Your payment has been received."]:["Recibo de pagamento da limpeza","Seu pagamento foi recebido."],
    payment_failed:en?["Please check your payment method","Payment was not completed. Open your account to review the payment status."]:["Verifique seu meio de pagamento","O pagamento não foi concluído. Consulte sua conta."],
    cancelled:en?["Your cleaning was cancelled","Your booking was cancelled. Check your account for any applicable payment or refund details."]:["Sua limpeza foi cancelada","Consulte sua conta para verificar pagamentos ou reembolsos aplicáveis."],
  };
  const [subject,message]=messages[type];
  return {subject:"GoodSpotless | "+subject,text:message+"\n\n"+(en?"Reference: ":"Referência: ")+data.reference+"\n"+(en?"Service date: ":"Data do serviço: ")+data.date+"\n"+(type==="paid"?(en?"Paid: ":"Pago: "):en?"Booking amount: ":"Valor da reserva: ")+price+"\n\nhttps://goodspotless.uk/\n\nGoodSpotless",idempotencyKey:"goodspotless-"+type+"-"+data.eventId};
}
// Call only from a verified server-side event outbox. A paid notice requires confirmed payment,
// never a redirect or a card setup event. Delivery adapter is not enabled.
