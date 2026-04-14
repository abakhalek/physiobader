const axios = require('axios');

const INFOBIP_BASE_URL = process.env.INFOBIP_BASE_URL || 'https://3ddqmm.api.infobip.com';
const INFOBIP_API_KEY = process.env.INFOBIP_API_KEY;
const INFOBIP_FROM_NUMBER = process.env.INFOBIP_FROM_NUMBER;

async function sendWhatsAppMessage(toNumber, clientName, appointmentDate, appointmentTime) {
  if (!INFOBIP_API_KEY || !INFOBIP_FROM_NUMBER) {
    console.error('Infobip not configured. Check INFOBIP_API_KEY and INFOBIP_FROM_NUMBER');
    return { success: false, error: 'WhatsApp service not configured' };
  }

  const message = `Bonjour ${clientName}, votre rendez-vous du ${appointmentDate} à ${appointmentTime} est confirmé.`;

  const formattedTo = toNumber.startsWith('+') ? toNumber : `+${toNumber}`;

  try {
    const response = await axios.post(
      `${INFOBIP_BASE_URL}/whatsapp/1/message/text`,
      {
        from: INFOBIP_FROM_NUMBER,
        to: formattedTo,
        content: {
          text: message
        }
      },
      {
        headers: {
          'Authorization': `App ${INFOBIP_API_KEY}`,
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        }
      }
    );

    return { success: true, messageId: response.data.messages?.[0]?.messageId };
  } catch (error) {
    console.error('WhatsApp send error:', error.response?.data || error.message);
    return { success: false, error: error.response?.data?.messages?.[0]?.status?.description || error.message };
  }
}

async function verifyInfobipCredentials() {
  if (!INFOBIP_API_KEY) {
    console.log('⚠️  Infobip API key not configured');
    return false;
  }
  console.log('✅ Infobip credentials configured');
  return true;
}

module.exports = { sendWhatsAppMessage, verifyInfobipCredentials };