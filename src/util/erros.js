class ErroApi extends Error {
  constructor(status, code, title, detail) {
    super(detail);
    this.status = status;
    this.code = code;
    this.title = title;
    this.detail = detail;
  }
}

function problema(req, { status, code, title, detail }) {
  return {
    type: `https://example.test/problemas/${code}`,
    title: title,                              
    status: status,                             
    detail: detail,                             
    instance: req.originalUrl,         
    code: code,                               
    correlation_id: req.correlationId,  
  };
}

module.exports = { ErroApi, problema };