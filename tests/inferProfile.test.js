const { formData, inferProfile } = require("../src/app");
const { setupDOM, setField } = require("./helpers/dom");

beforeEach(() => {
  setupDOM();
  formData.shopping = "";
  formData.lateNight = "";
  formData.photoName = "";
});

describe("inferProfile — data value scoring", () => {
  test("returns base value of 6.0 when no fields are filled", () => {
    setField("interests", "");
    const profile = inferProfile();
    expect(profile.dataValue).toBe("6.0");
  });

  test("adds 3 for name", () => {
    setField("name", "Alice");
    setField("interests", "");
    expect(inferProfile().dataValue).toBe("9.0");
  });

  test("adds 9 for email", () => {
    setField("email", "alice@example.com");
    setField("interests", "");
    expect(inferProfile().dataValue).toBe("15.0");
  });

  test("adds 5 for city", () => {
    setField("city", "London");
    setField("interests", "");
    expect(inferProfile().dataValue).toBe("11.0");
  });

  test("adds 3 for morningApp", () => {
    setField("morningApp", "Instagram");
    setField("interests", "");
    expect(inferProfile().dataValue).toBe("9.0");
  });

  test("adds 4 for transport", () => {
    setField("transport", "bus");
    setField("interests", "");
    expect(inferProfile().dataValue).toBe("10.0");
  });

  test("adds 6 for shopping=yes", () => {
    formData.shopping = "yes";
    setField("interests", "");
    expect(inferProfile().dataValue).toBe("12.0");
  });

  test("does not add for shopping=no", () => {
    formData.shopping = "no";
    setField("interests", "");
    expect(inferProfile().dataValue).toBe("6.0");
  });

  test("adds 4 for lateNight=yes", () => {
    formData.lateNight = "yes";
    setField("interests", "");
    expect(inferProfile().dataValue).toBe("10.0");
  });

  test("does not add for lateNight=no", () => {
    formData.lateNight = "no";
    setField("interests", "");
    expect(inferProfile().dataValue).toBe("6.0");
  });

  test("adds 12 for photo upload", () => {
    formData.photoName = "face.jpg";
    setField("interests", "");
    expect(inferProfile().dataValue).toBe("18.0");
  });

  test("adds 2.5 per interest", () => {
    setField("interests", "music, sport, food");
    expect(inferProfile().dataValue).toBe("13.5");
  });

  test("all fields filled produces correct total", () => {
    setField("name", "Alice");
    setField("email", "alice@example.com");
    setField("city", "London");
    setField("morningApp", "Instagram");
    setField("transport", "bus");
    setField("interests", "music, food");
    formData.shopping = "yes";
    formData.lateNight = "yes";
    formData.photoName = "face.jpg";
    // 6 + 3 + 9 + 5 + 3 + 4 + 6 + 4 + 12 + 2*2.5 = 57
    expect(inferProfile().dataValue).toBe("57.0");
  });
});

describe("inferProfile — data points", () => {
  test("includes Name when name is filled", () => {
    setField("name", "Alice");
    setField("interests", "");
    expect(inferProfile().dataPoints).toContain("Name");
  });

  test("excludes Name when name is empty", () => {
    setField("interests", "");
    expect(inferProfile().dataPoints).not.toContain("Name");
  });

  test("includes Facial image when photo is uploaded", () => {
    formData.photoName = "photo.jpg";
    setField("interests", "");
    expect(inferProfile().dataPoints).toContain("Facial image");
  });

  test("includes Interest graph when interests are provided", () => {
    setField("interests", "music, food");
    expect(inferProfile().dataPoints).toContain("Interest graph");
  });

  test("excludes Interest graph when interests field is empty", () => {
    setField("interests", "");
    expect(inferProfile().dataPoints).not.toContain("Interest graph");
  });

  test("all 9 data points present when everything is filled", () => {
    setField("name", "Alice");
    setField("email", "a@b.com");
    setField("city", "London");
    setField("morningApp", "Instagram");
    setField("transport", "bus");
    setField("interests", "music");
    formData.shopping = "yes";
    formData.lateNight = "yes";
    formData.photoName = "face.jpg";
    expect(inferProfile().dataPoints).toHaveLength(9);
  });
});

describe("inferProfile — ad tags", () => {
  test("generates city resident tag", () => {
    setField("city", "London");
    setField("interests", "");
    expect(inferProfile().adTags).toContain("London resident");
  });

  test("generates high-conversion shopper tag for shopping=yes", () => {
    formData.shopping = "yes";
    setField("interests", "");
    expect(inferProfile().adTags).toContain("high-conversion online shopper");
  });

  test("does not generate shopper tag for shopping=no", () => {
    formData.shopping = "no";
    setField("interests", "");
    expect(inferProfile().adTags).not.toContain("high-conversion online shopper");
  });

  test("generates late-night tag for lateNight=yes", () => {
    formData.lateNight = "yes";
    setField("interests", "");
    expect(inferProfile().adTags).toContain("late-night attention segment");
  });

  test("uses first interest as enthusiast tag", () => {
    setField("interests", "music, food, fashion");
    expect(inferProfile().adTags).toContain("music enthusiast");
  });

  test("generates morning user tag from morningApp", () => {
    setField("morningApp", "TikTok");
    setField("interests", "");
    expect(inferProfile().adTags).toContain("TikTok morning user");
  });
});

describe("inferProfile — interests parsing", () => {
  test("trims whitespace from each interest", () => {
    setField("interests", "  music  ,  food  ,  fashion  ");
    expect(inferProfile().interests).toEqual(["music", "food", "fashion"]);
  });

  test("filters out empty items from interests", () => {
    setField("interests", "music,,food");
    expect(inferProfile().interests).toEqual(["music", "food"]);
  });

  test("returns empty array when interests field is blank", () => {
    setField("interests", "");
    expect(inferProfile().interests).toHaveLength(0);
  });

  test("handles a single interest", () => {
    setField("interests", "gaming");
    expect(inferProfile().interests).toEqual(["gaming"]);
  });
});

describe("inferProfile — possible uses", () => {
  test("generates email match use when email is provided", () => {
    setField("email", "test@example.com");
    setField("interests", "");
    expect(inferProfile().possibleUses).toContain(
      "Match your identity across platforms and mailing lists"
    );
  });

  test("generates face-linked profile use when photo is uploaded", () => {
    formData.photoName = "face.jpg";
    setField("interests", "");
    expect(inferProfile().possibleUses).toContain(
      "Generate a face-linked profile that can outlive this interaction"
    );
  });

  test("generates late-night targeting use when lateNight=yes", () => {
    formData.lateNight = "yes";
    setField("interests", "");
    expect(inferProfile().possibleUses).toContain(
      "Target you during lower-resistance browsing hours at night"
    );
  });

  test("returns empty possibleUses when no fields filled", () => {
    setField("interests", "");
    expect(inferProfile().possibleUses).toHaveLength(0);
  });
});
