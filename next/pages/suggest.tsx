import { permanentRedirect } from "next/navigation";

export default function SuggestPage() {
  permanentRedirect("/watchlist#suggest");
}
