import { getAnnouncements } from "@/lib/announcements";
import { FloatingAdvertisement } from "@/components/floating-advertisement";

export async function FloatingAdvertisementSlot() {
  const announcements = await getAnnouncements("home");
  const ad = announcements[0];
  return ad ? <FloatingAdvertisement ad={ad} /> : null;
}
