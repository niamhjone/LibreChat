const express = require('express');
const { middleware: pendoMiddleware } = require('pendo-server-sdk');
const { uaParser, checkBan, requireJwtAuth, configMiddleware } = require('~/server/middleware');
const router = express.Router();

const { v1 } = require('./v1');
const chatV1 = require('./chatV1');
const v2 = require('./v2');
const chatV2 = require('./chatV2');

router.use(requireJwtAuth);
router.use(checkBan);
router.use(uaParser);
router.use(configMiddleware);
// FORK: Pendo Agent Analytics. Names the visitor and conversation of each Assistants chat turn.
// It sits here rather than in `server/index.js` because `req.user` is set by `requireJwtAuth`.
router.post(
  ['/v1/chat', '/v2/chat'],
  pendoMiddleware((req) => ({
    visitorId: req.user?.id, // TODO: map to the visitor id your Pendo web snippet uses
    accountId: req.user?.tenantId, // TODO: map to the Pendo account id
    // TODO: a new conversation sends no `conversationId`; chatV1 creates one after this runs.
    conversationId: req.body?.conversationId,
  })),
);
router.use('/v1/', v1);
router.use('/v1/chat', chatV1);
router.use('/v2/', v2);
router.use('/v2/chat', chatV2);

module.exports = router;
