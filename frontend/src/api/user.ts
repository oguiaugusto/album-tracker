import type { Id } from 'react-toastify';
import { api } from '.';
import type { UserPublic } from '../types/user';
import { handleToastError } from '../utils/handleToastError';

const PROFILE_ENDPOINT = '/user/me';
const CHANGE_NAME_ENDPOINT = '/user/change-name';

async function getProfile() {
  try {
    const { data } = await api.get<UserPublic>(PROFILE_ENDPOINT);
    return data;
  } catch (err: any) {
    handleToastError(err, 'Error on loading profile');
    return null;
  }
}

async function changeName(name: string, toastId: Id) {
  try {
    const { data } = await api.patch<{ name: string }>(CHANGE_NAME_ENDPOINT, { name });
    return data;
  } catch (err: any) {
    handleToastError(err, 'Error updating name', toastId)
    return null;
  }
}

export { getProfile, changeName };
