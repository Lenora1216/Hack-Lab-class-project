const { formData, buildReceipt } = require("../src/app");
const { setupDOM, setField } = require("./helpers/dom");

beforeEach(() => {
  setupDOM();
  formData.shopping = "";
  formData.lateNight = "";
  formData.photoName = "";
});

function receiptHTML() {
  return document.getElementById("receiptCard").innerHTML;
}

describe("buildReceipt — basic rendering", () => {
  test("shows visitor name when provided", () => {
    setField("name", "Alice");
    buildReceipt();
    expect(receiptHTML()).toContain("Alice");
  });

  test("shows Anonymous when name is empty", () => {
    buildReceipt();
    expect(receiptHTML()).toContain("Anonymous");
  });

  test("shows Not provided when email is empty", () => {
    buildReceipt();
    expect(receiptHTML()).toContain("Not provided");
  });

  test("shows Unknown when city is empty", () => {
    buildReceipt();
    expect(receiptHTML()).toContain("Unknown");
  });

  test("shows Uploaded when photo was provided", () => {
    formData.photoName = "face.jpg";
    buildReceipt();
    expect(receiptHTML()).toContain("Uploaded");
  });

  test("shows Not uploaded when no photo", () => {
    buildReceipt();
    expect(receiptHTML()).toContain("Not uploaded");
  });

  test("shows data value with dollar sign", () => {
    buildReceipt();
    expect(receiptHTML()).toContain("$6.0");
  });

  test("shows No tags created when no tags generated", () => {
    setField("interests", "");
    buildReceipt();
    expect(receiptHTML()).toContain("No tags created");
  });

  test("shows No downstream uses when no fields filled", () => {
    setField("interests", "");
    buildReceipt();
    expect(receiptHTML()).toContain("No downstream uses generated");
  });
});

describe("buildReceipt — XSS protection", () => {
  test("escapes HTML in name field", () => {
    setField("name", '<script>alert(1)</script>');
    buildReceipt();
    expect(receiptHTML()).not.toContain("<script>");
    expect(receiptHTML()).toContain("&lt;script&gt;");
  });

  test("escapes HTML injection in email field", () => {
    setField("email", '<img src=x onerror=alert(1)>');
    buildReceipt();
    // malicious tag must not be parsed as an element
    expect(document.querySelector("#receiptCard img")).toBeNull();
    expect(receiptHTML()).toContain("&lt;img");
  });

  test("escapes HTML in city field", () => {
    setField("city", "<London>");
    buildReceipt();
    expect(receiptHTML()).not.toContain("<London>");
    expect(receiptHTML()).toContain("&lt;London&gt;");
  });

  test("escapes HTML injected via interests", () => {
    setField("interests", "<img src=x onerror=alert(1)>");
    buildReceipt();
    expect(receiptHTML()).not.toContain("<img");
    expect(receiptHTML()).toContain("&lt;img");
  });

  test("escapes HTML in city-based ad tag", () => {
    setField("city", "<evil>");
    buildReceipt();
    expect(receiptHTML()).not.toContain("<evil>");
  });
});
