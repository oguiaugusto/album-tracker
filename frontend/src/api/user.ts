import { api } from '.';
import type { UserPublic } from '../types/user';
import { handleToastError } from '../utils/handleToastError';

const PROFILE_ENDPOINT = '/user/me';

async function getProfile() {
  try {
    const { data } = await api.get<UserPublic>(PROFILE_ENDPOINT);
    return data;
  } catch (err: any) {
    handleToastError(err, 'Error on loading profile');
    return null;
  }
}

export { getProfile };
