const { formData, downloadReceipt } = require("../src/app");
const { setupDOM, setField } = require("./helpers/dom");

beforeEach(() => {
  setupDOM();
  formData.shopping = "";
  formData.lateNight = "";
  formData.photoName = "";

  global.URL.createObjectURL = jest.fn(() => "blob:mock-url");
  global.URL.revokeObjectURL = jest.fn();
});

function capturePayload() {
  let captured = null;
  const OriginalBlob = global.Blob;
  global.Blob = function (parts) {
    captured = JSON.parse(parts[0]);
    return new OriginalBlob(parts);
  };
  downloadReceipt();
  global.Blob = OriginalBlob;
  return captured;
}

describe("downloadReceipt — payload structure", () => {
  test("payload contains all required top-level keys", () => {
    const payload = capturePayload();
    expect(payload).toHaveProperty("generated_at");
    expect(payload).toHaveProperty("project_title");
    expect(payload).toHaveProperty("visitor_input");
    expect(payload).toHaveProperty("inferred_profile");
  });

  test("generated_at is a valid ISO timestamp", () => {
    const payload = capturePayload();
    expect(new Date(payload.generated_at).toISOString()).toBe(payload.generated_at);
  });

  test("project_title is correct", () => {
    const payload = capturePayload();
    expect(payload.project_title).toBe("The Price of a Few Details");
  });

  test("visitor_input contains all expected fields", () => {
    const payload = capturePayload();
    const vi = payload.visitor_input;
    expect(vi).toHaveProperty("name");
    expect(vi).toHaveProperty("email");
    expect(vi).toHaveProperty("city");
    expect(vi).toHaveProperty("interests");
    expect(vi).toHaveProperty("morningApp");
    expect(vi).toHaveProperty("transport");
    expect(vi).toHaveProperty("shopping");
    expect(vi).toHaveProperty("lateNight");
    expect(vi).toHaveProperty("reflection");
    expect(vi).toHaveProperty("photo_uploaded");
    expect(vi).toHaveProperty("photo_name");
  });

  test("inferred_profile contains all expected fields", () => {
    const payload = capturePayload();
    const ip = payload.inferred_profile;
    expect(ip).toHaveProperty("collected_data_points");
    expect(ip).toHaveProperty("assigned_tags");
    expect(ip).toHaveProperty("possible_uses");
    expect(ip).toHaveProperty("estimated_data_value");
  });

  test("photo_uploaded is true when photo is set", () => {
    formData.photoName = "face.jpg";
    const payload = capturePayload();
    expect(payload.visitor_input.photo_uploaded).toBe(true);
    expect(payload.visitor_input.photo_name).toBe("face.jpg");
  });

  test("photo_uploaded is false and photo_name is null when no photo", () => {
    const payload = capturePayload();
    expect(payload.visitor_input.photo_uploaded).toBe(false);
    expect(payload.visitor_input.photo_name).toBeNull();
  });

  test("visitor_input reflects filled form fields", () => {
    setField("name", "Alice");
    setField("email", "alice@example.com");
    setField("city", "London");
    const payload = capturePayload();
    expect(payload.visitor_input.name).toBe("Alice");
    expect(payload.visitor_input.email).toBe("alice@example.com");
    expect(payload.visitor_input.city).toBe("London");
  });

  test("interests in payload is an array", () => {
    setField("interests", "music, food");
    const payload = capturePayload();
    expect(Array.isArray(payload.visitor_input.interests)).toBe(true);
    expect(payload.visitor_input.interests).toContain("music");
  });
});

describe("downloadReceipt — browser APIs", () => {
  test("calls URL.createObjectURL", () => {
    downloadReceipt();
    expect(global.URL.createObjectURL).toHaveBeenCalled();
  });

  test("calls URL.revokeObjectURL to clean up", () => {
    downloadReceipt();
    expect(global.URL.revokeObjectURL).toHaveBeenCalledWith("blob:mock-url");
  });
});
