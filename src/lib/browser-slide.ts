/** The gesture to go back of some phones already slides the page: sliding it again would stutter. */
let slid = false;

if (typeof window !== "undefined")
  window.addEventListener("popstate", (event) => {
    slid = event.hasUAVisualTransition;
  });

/** Whether the browser animated this change. Each answer is valid for one change. */
export function takeBrowserSlide() {
  const answer = slid;
  slid = false;
  return answer;
}
