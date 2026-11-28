package general

type Response struct {
	Status  bool   `json:"status"`
	Message string `json:"message,omitempty"`
	Data    any    `json:"data,omitempty"`
	Total   int64  `json:"total,omitempty"`
}

func RespOk(data any) Response {
	return Response{
		Status: true,
		Data:   data,
	}
}

func RespMsgOk(msg string) Response {
	return Response{
		Status:  true,
		Message: msg,
	}
}

func RespErr(err string) Response {
	return Response{
		Status:  false,
		Message: err,
	}
}

func RespPageOk(data any, total int64) Response {
	return Response{
		Status: true,
		Data:   data,
		Total:  total,
	}
}
