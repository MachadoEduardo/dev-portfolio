import { site } from "./site";
import { sound } from "./sound";

/** Copia o e-mail e diz se deu certo. */
export async function copyEmail() {
  try {
    await navigator.clipboard.writeText(site.email);
    sound.success();
    return true;
  } catch {
    return false;
  }
}
