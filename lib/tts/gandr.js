const routes = require('express').Router();
const assert = require('assert');
const bent = require('bent');
const GANDR_URL = 'https://tts.gandr.ai';

routes.post('/', async(req, res) => {
  const {logger} = req.app.locals;
  const {voice, text} = req.body;
  try {
    assert(process.env.GANDR_API_KEY, 'GANDR_API_KEY is not set');
    const startAt = process.hrtime();
    const post = bent(GANDR_URL, 'POST', 'buffer', {
      'Authorization': `Bearer ${process.env.GANDR_API_KEY}`,
      'Accept': 'audio/mpeg',
      'Content-Type': 'application/json'
    });
    const mp3 = await post('/v1/audio/speech', {
      model: 'tts-1',
      voice: voice || 'gandr-mia',
      input: text,
      response_format: 'mp3'
    });
    const diff = process.hrtime(startAt);
    const time = diff[0] * 1e3 + diff[1] * 1e-6;
    const rtt = time.toFixed(0);

    logger.info(`successfully synthesized speech using gandr in ${rtt} ms`);
    res.set('Content-Type', 'audio/mpeg');
    res.set('Content-Length', mp3.length);
    res.send(mp3);
  } catch (err) {
    logger.info({err}, 'synthAudio: Error synthesizing speech using gandr');
    res.status(400).json({error: err.message});
    throw err;
  }
});

module.exports = routes;
