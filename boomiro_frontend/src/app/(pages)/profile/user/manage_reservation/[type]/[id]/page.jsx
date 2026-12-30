import http from '@/app/api/axiosInstance';
import { getToken } from '@/lib/server/actions/cookies';
import { ManageReservationSingle } from '@/components/layout/profileUser';

async function ManageReservationSignlePage({ params }) {
  params = await params;
  const { type, id } = params;

  let singleData = {};

  try {
    const token = await getToken();
    const response = await http({
      url: `/${type === 'tour' ? 'Tour' : type}/reservation/${id}`,
      method: 'GET',
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
    singleData = response.data.data;
  } catch (err) {
    console.log('Single error: ', err);
  }

  return <ManageReservationSingle reserveType={type} reserve={singleData} />;
}

export default ManageReservationSignlePage;
