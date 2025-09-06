const sendTicketEmail = async (userEmail, eventDetails, ticketInfo) => {
  console.log('\n=== TICKET SENT ===');
  console.log(`To: ${userEmail}`);
  console.log(`Event: ${eventDetails.title}`);
  console.log(`Date: ${new Date(eventDetails.date).toLocaleDateString()}`);
  console.log(`Time: ${eventDetails.time}`);
  console.log(`Location: ${eventDetails.location}`);
  console.log(`Tickets: ${ticketInfo.quantity}`);
  console.log(`Amount: $${ticketInfo.amount}`);
  console.log(`Ticket ID: ${ticketInfo.ticketId}`);
  console.log('==================\n');
  
  return true;
};

module.exports = { sendTicketEmail };