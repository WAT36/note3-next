const { Authenticator } = require("cognito-at-edge");
const fs = require("fs");

// デプロイ環境で読み込みファイル名を変えること
const value = JSON.parse(fs.readFileSync("./ids.dev.json", "utf8"));
const authenticator = new Authenticator({
  region: value.REGION,
  userPoolId: value.USERPOOL_ID,
  userPoolAppId: value.USERPOOL_APPCLIENT_ID,
  userPoolDomain: value.USERPOOL_COGNITO_DOMAIN,
});

exports.handler = async (event) => {
  const request = event.Records[0].cf.request;
  const uri = request.uri;
  if (uri.endsWith('/')) {
    request.uri += 'index.html';
  } else if (!uri.includes('.')) {
    request.uri += '/index.html';
  }
  return authenticator.handle(event);
};
