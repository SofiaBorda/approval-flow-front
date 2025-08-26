export interface UserSummary {
  id: string;
  username: string;
}

export interface RequestInterface {
  id: string;
  title: string;
  description?: string;
  type: string;
  status: RequestStatusEnum;
  createdAt: string;
  requesterUser: UserSummary;
  approverUser: UserSummary;
  history: {
    action: string;
    user: { username: string };
    comment?: string;
    updateAt: string;
  }[];
  lastUpdatedAt?:string;
}


export enum RequestStatusEnum {
  PENDIENTE = "Pendiente",
  APROBADO = "Aprobado",
  RECHAZADO = "Rechazado",
}