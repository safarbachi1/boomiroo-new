import AddAccommodationContent from '@/components/layout/accommodations-add';
import { getAddedAccommodationInfo } from '@/lib/server/actions/accommodations';
import { getToken } from '@/lib/server/actions/cookies';

async function AddAccommodationPage(props) {
  const params = await props.params;
  const id = params.id;
  const token = await getToken();
  const { addedAccomRes, addedAccomErr } = await getAddedAccommodationInfo(token, id);

  return <AddAccommodationContent initialInformations={addedAccomRes} id={id} />;
}

export default AddAccommodationPage;
