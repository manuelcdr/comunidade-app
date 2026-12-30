import { appStore } from "@/store/app-store";

/** Opens what is saved in this browser. Called once, by the shell; returns how to stop. */
export const startStore = (whenFull: () => void) => appStore.start(whenFull);
