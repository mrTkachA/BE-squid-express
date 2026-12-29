interface HttpErrorBody {
  status: number;
  message: string;
}

export const isHttpError = (err: unknown): err is HttpErrorBody =>
  typeof err === "object" && err !== null && "status" in err;

export interface AddPlayerBody {
  name: string;
  number: number;
  startSalary: number;
}
