const { formData, restartStory, getFieldValue } = require("../src/app");
const { setupDOM, setField } = require("./helpers/dom");

beforeEach(() => {
  setupDOM();
  formData.shopping = "yes";
  formData.lateNight = "yes";
  formData.photoName = "face.jpg";
  window.scrollTo = jest.fn();
});

describe("restartStory — form field reset", () => {
  test("clears name field", () => {
    setField("name", "Alice");
    restartStory();
    expect(getFieldValue("name")).toBe("");
  });

  test("clears email field", () => {
    setField("email", "alice@example.com");
    restartStory();
    expect(getFieldValue("email")).toBe("");
  });

  test("clears city field", () => {
    setField("city", "London");
    restartStory();
    expect(getFieldValue("city")).toBe("");
  });

  test("clears morningApp field", () => {
    setField("morningApp", "Instagram");
    restartStory();
    expect(getFieldValue("morningApp")).toBe("");
  });

  test("clears transport field", () => {
    setField("transport", "bus");
    restartStory();
    expect(getFieldValue("transport")).toBe("");
  });

  test("resets interests to default value", () => {
    setField("interests", "gaming, cooking");
    restartStory();
    expect(getFieldValue("interests")).toBe("music, food, fashion");
  });

  test("clears reflection field", () => {
    setField("reflection", "Some thought");
    restartStory();
    expect(getFieldValue("reflection")).toBe("");
  });
});

describe("restartStory — formData state reset", () => {
  test("clears formData.shopping", () => {
    restartStory();
    expect(formData.shopping).toBe("");
  });

  test("clears formData.lateNight", () => {
    restartStory();
    expect(formData.lateNight).toBe("");
  });

  test("clears formData.photoName", () => {
    restartStory();
    expect(formData.photoName).toBe("");
  });
});

describe("restartStory — UI state reset", () => {
  test("hides photoName element", () => {
    const el = document.getElementById("photoName");
    el.classList.remove("hidden");
    restartStory();
    expect(el.classList.contains("hidden")).toBe(true);
  });

  test("resets processingFill width to 0%", () => {
    document.getElementById("processingFill").style.width = "100%";
    restartStory();
    expect(document.getElementById("processingFill").style.width).toBe("0%");
  });

  test("removes active class from shopping buttons", () => {
    document.getElementById("shopping-yes").classList.add("active");
    document.getElementById("shopping-no").classList.add("active");
    restartStory();
    expect(document.getElementById("shopping-yes").classList.contains("active")).toBe(false);
    expect(document.getElementById("shopping-no").classList.contains("active")).toBe(false);
  });

  test("removes active class from lateNight buttons", () => {
    document.getElementById("lateNight-yes").classList.add("active");
    restartStory();
    expect(document.getElementById("lateNight-yes").classList.contains("active")).toBe(false);
  });

  test("navigates back to step 0", () => {
    restartStory();
    expect(document.getElementById("step-0").classList.contains("hidden")).toBe(false);
  });

  test("hides all steps except step 0 after restart", () => {
    restartStory();
    for (let i = 1; i < 8; i++) {
      expect(document.getElementById(`step-${i}`).classList.contains("hidden")).toBe(true);
    }
  });
});
