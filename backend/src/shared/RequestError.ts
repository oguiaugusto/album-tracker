class RequestError {
  constructor(public status: number, public message: string | string[]) {}
}

export default RequestError;
