function setupDOM() {
  document.body.innerHTML = `
    <input id="name" value="" />
    <input id="email" value="" />
    <input id="city" value="" />
    <input id="morningApp" value="" />
    <input id="transport" value="" />
    <input id="interests" value="" />
    <textarea id="reflection"></textarea>
    <input id="photo" type="file" />
    <p id="photoName" class="hidden"></p>
    <div id="receiptCard"></div>
    <span id="progressStepLabel"></span>
    <span id="progressPercentLabel"></span>
    <div id="progressFill" style="width: 0%"></div>
    <div id="processingFill" style="width: 0%"></div>
    ${Array.from({ length: 8 }, (_, i) => `<div id="step-${i}" class="${i === 0 ? "" : "hidden"}"></div>`).join("")}
    <button id="shopping-yes"></button>
    <button id="shopping-no"></button>
    <button id="lateNight-yes"></button>
    <button id="lateNight-no"></button>
  `;
}

function setField(id, value) {
  document.getElementById(id).value = value;
}

module.exports = { setupDOM, setField };
