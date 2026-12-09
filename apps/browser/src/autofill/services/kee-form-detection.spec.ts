import AutofillField from "../models/autofill-field";

import {
  getKeePasswordRole,
  getKeeSubmittedPasswords,
  hasKeeUsernameLocator,
} from "./kee-form-detection";

const password = (htmlName: string, value: string, autoCompleteType?: string) =>
  Object.assign(new AutofillField(), { type: "password", htmlName, value, autoCompleteType });

describe("Kee form detection", () => {
  it("recognizes the same username vocabulary in names and labels", () => {
    expect(
      hasKeeUsernameLocator(Object.assign(new AutofillField(), { htmlName: "j_username" })),
    ).toBe(true);
    expect(
      hasKeeUsernameLocator(Object.assign(new AutofillField(), { "label-tag": " User Name " })),
    ).toBe(true);
  });

  it("respects autocomplete and detects the confirmation field in a change form", () => {
    expect(getKeePasswordRole(password("password", "", "section-security current-password"))).toBe(
      "current",
    );
    expect(getKeePasswordRole(password("newPassword", ""))).toBe("new");
    expect(getKeePasswordRole(password("confirmPassword", "", "new-password"))).toBe(
      "confirmation",
    );
  });

  it("uses the repeated value in an unlabelled three-password submission", () => {
    expect(
      getKeeSubmittedPasswords([
        password("one", "old"),
        password("two", "new"),
        password("three", "new"),
      ]),
    ).toEqual({ password: "old", newPassword: "new" });
  });

  it("recognizes a confirmed registration without an old password", () => {
    expect(getKeeSubmittedPasswords([password("one", "new"), password("two", "new")])).toEqual({
      password: "",
      newPassword: "new",
    });
  });

  it("suppresses a save when the password confirmation differs", () => {
    expect(
      getKeeSubmittedPasswords([
        password("currentPassword", "old"),
        password("newPassword", "new"),
        password("confirmPassword", "typo"),
      ]),
    ).toEqual({ password: "", newPassword: "" });
  });
});
