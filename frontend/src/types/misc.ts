import type { AxiosResponse } from 'axios';

export type AxiosRes<T> = AxiosResponse<T, any, any>;
