"use strict";

const sample = window.presscheckSample;
const byId = (id) => document.getElementById(id);

if (sample) {
  const views = {
    "reference.png": "Approved master",
    "aligned.png": "Aligned proof",
    "overlay.png": "Registered overlay",
    "heatmap.png": "Measured difference heatmap",
  };
  const viewButtons = [...document.querySelectorAll("[data-view]")];
  const marker = byId("finding-marker");
  const detail = byId("finding-detail");
  const findingList = byId("finding-list");

  function chooseView(name) {
    const title = views[name];
    const image = byId("view-image");
    image.src = "assets/" + name;
    image.alt = title + " of the fictional Orbit Club card pack";
    byId("view-caption").textContent = title + " · Orbit Club card pack";
    for (const button of viewButtons) {
      button.setAttribute("aria-pressed", String(button.dataset.view === name));
    }
  }

  function chooseFinding(finding, selected) {
    for (const button of findingList.querySelectorAll("button")) {
      button.setAttribute("aria-pressed", String(button === selected));
    }
    detail.textContent = finding.recommendation;
    marker.hidden = !finding.bbox;
    if (finding.bbox) {
      const [left, top, right, bottom] = finding.bbox;
      marker.style.left = left * 100 / sample.width + "%";
      marker.style.top = top * 100 / sample.height + "%";
      marker.style.width = (right - left) * 100 / sample.width + "%";
      marker.style.height = (bottom - top) * 100 / sample.height + "%";
    }
  }

  byId("inspection-status").textContent = sample.status;
  byId("changed-area").textContent = sample.changedArea.toFixed(2) + "%";
  byId("finding-count").textContent = String(sample.findings.length);
  for (const button of viewButtons) {
    button.addEventListener("click", () => chooseView(button.dataset.view));
  }
  for (const finding of sample.findings) {
    const button = document.createElement("button");
    const severity = document.createElement("span");
    severity.textContent = finding.severity;
    button.type = "button";
    button.setAttribute("aria-pressed", "false");
    button.append(finding.id + " · " + finding.title, severity);
    button.addEventListener("click", () => chooseFinding(finding, button));
    findingList.append(button);
  }

  const tutorial = byId("tutorial");
  const launch = byId("start-tour");
  const heading = byId("tutorial-title");
  const next = byId("tutorial-next");
  const back = byId("tutorial-back");
  const steps = [
    ["Compare the files", "Switch between Master and Proof to see the original synthetic card pack and its revised artwork."],
    ["See what changed", "Overlay aligns both files. Heatmap makes measured differences easier to locate."],
    ["Inspect the evidence", "Choose a finding to show its measured region. Download the PDF or JSON to review the full inspection."],
  ];
  let step = 0;

  function showStep() {
    const [title, copy] = steps[step];
    byId("tutorial-count").textContent = "Step " + (step + 1) + " of " + steps.length;
    heading.textContent = title;
    byId("tutorial-copy").textContent = copy;
    back.hidden = step === 0;
    next.textContent = step === steps.length - 1 ? "Review findings" : "Next";
    heading.focus();
  }

  launch.addEventListener("click", () => {
    step = 0;
    tutorial.returnValue = "";
    tutorial.showModal();
    showStep();
  });
  tutorial.addEventListener("close", () => {
    if (tutorial.returnValue === "review") findingList.firstElementChild?.focus();
    else launch.focus();
  });
  byId("tutorial-close").addEventListener("click", () => tutorial.close());
  back.addEventListener("click", () => { step -= 1; showStep(); });
  next.addEventListener("click", () => {
    if (step + 1 < steps.length) {
      step += 1;
      showStep();
      return;
    }
    chooseView("overlay.png");
    findingList.firstElementChild?.click();
    tutorial.close("review");
  });
}
