/**
 * Says so when a video can't load, with a link to the file, instead of leaving a dead player.
 * Browsers report a bad address on the <source> (which doesn't bubble), hence the capture listener.
 */
export function explainVideoFailure(video: HTMLVideoElement): void {
  const explain = () => {
    if (video.nextElementSibling?.matches("[data-video-failed]")) return;
    const src = video.currentSrc || video.src || video.querySelector("source")?.src;
    const note = document.createElement("p");
    note.dataset.videoFailed = "";
    note.setAttribute("role", "status");
    note.className = "w-full mt-3 mb-0 text-center text-sm text-base-content/80";
    note.append("This video didn't load. ");
    if (src) {
      const link = document.createElement("a");
      link.href = src;
      link.className = "underline hover:text-primary";
      link.textContent = "Open the video file";
      note.append(link, ".");
    }
    video.after(note);
  };
  video.addEventListener("error", explain, { capture: true });
}
