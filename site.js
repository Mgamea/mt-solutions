// Envoi des formulaires. Sur l'hébergement avec PHP, le message va à mougatech/api.php.
// Sans PHP (GitHub Pages), le visiteur reçoit un lien qui prépare le courriel. Rien n'est annoncé « envoyé » sans l'être.
const MT_MAIL = 'contact@mougatechsolutions.ca';

async function mtSend(data) {
  try {
    const r = await fetch('mougatech/api.php?a=request', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...data, lang }),
    });
    const j = await r.json();
    if (r.ok && j.ok) return 'sent';
    if (j.error === 'busy' || j.error === 'fields') return j.error;
  } catch (e) { /* pas de serveur : on passe au courriel */ }
  return 'mail';
}

function mtResult(box, state, data) {
  const fr = lang === 'fr';
  box.hidden = false;
  box.setAttribute('role', 'status');
  if (state === 'sent') {
    box.textContent = fr ? 'Merci ! Votre message est reçu. Nous vous écrirons à l’adresse indiquée.' : 'Thank you! We have your message and will write to the address you gave.';
  } else if (state === 'fields') {
    box.textContent = fr ? 'Entrez votre nom, un courriel valide et votre message.' : 'Enter your name, a valid email and your message.';
  } else if (state === 'busy') {
    box.textContent = (fr ? 'Trop de messages pour le moment. Écrivez-nous à ' : 'Too many messages right now. Write to us at ') + MT_MAIL + '.';
  } else {
    const body = [data.name, data.company, data.email, data.phone].filter(Boolean).join('\n') + '\n\n' + (data.message || '');
    const a = document.createElement('a');
    a.className = 'btn-primary';
    a.style.margin = '10px 0';
    a.href = 'mailto:' + MT_MAIL + '?subject=' + encodeURIComponent((data.subject || 'Contact') + ' : ' + data.name) + '&body=' + encodeURIComponent(body);
    a.textContent = fr ? 'Ouvrir mon courriel' : 'Open my email';
    box.textContent = fr ? 'Il reste une étape : envoyez votre message avec votre application de courriel.' : 'One step left: send your message with your email app.';
    box.append(document.createElement('br'), a, document.createElement('br'), (fr ? 'ou écrivez à ' : 'or write to ') + MT_MAIL);
  }
}

function mtValid(d) {
  return d.name && /^\S+@\S+\.\S+$/.test(d.email) && d.message;
}
