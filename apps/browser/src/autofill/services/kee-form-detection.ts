import AutofillField from "../models/autofill-field";

// Username names and the first-recognized-field preference follow Kee's form scanner.
const usernameNames = new Set([
  "username",
  "j_username",
  "user_name",
  "user",
  "user-name",
  "login",
  "vb_login_username",
  "name",
  "user name",
  "user id",
  "user-id",
  "userid",
  "email",
  "e-mail",
  "id",
  "form_loginname",
  "wpname",
  "mail",
  "loginid",
  "login id",
  "login_name",
  "openid_identifier",
  "authentication_email",
  "openid",
  "auth_email",
  "auth_id",
  "authentication_identifier",
  "authentication_id",
  "customer_number",
  "customernumber",
  "onlineid",
]);

export function hasKeeUsernameLocator(field: AutofillField): boolean {
  return [field.htmlName, field["label-tag"], field["label-aria"]].some(
    (name) => typeof name === "string" && usernameNames.has(name.trim().toLowerCase()),
  );
}

export type KeePasswordRole = "current" | "new" | "confirmation";

export function getKeePasswordRole(field: AutofillField): KeePasswordRole | undefined {
  const autocomplete =
    typeof field.autoCompleteType === "string"
      ? field.autoCompleteType.toLowerCase().split(/\s+/)
      : [];
  if (autocomplete.includes("current-password")) {
    return "current";
  }
  if (field.type !== "password" && !autocomplete.includes("new-password")) {
    return undefined;
  }

  const locators = [
    field.htmlID,
    field.htmlName,
    field["label-tag"],
    field["label-aria"],
    field.placeholder,
  ].map((value) =>
    typeof value === "string" ? value.toLowerCase().replace(/[^\p{L}\d]/gu, "") : "",
  );
  if (
    locators.some((value) =>
      /(?:confirm|repeat|retype|verify).*(?:password|passwd|passphrase)|(?:password|passwd|passphrase).*(?:confirm|repeat|retype|verify)|确认密码|重复密码|再次输入密码/.test(
        value,
      ),
    )
  ) {
    return "confirmation";
  }
  if (
    autocomplete.includes("new-password") ||
    locators.some((value) =>
      /(?:new|create|choose).*(?:password|passwd|passphrase)|(?:password|passwd|passphrase)new|新密码/.test(
        value,
      ),
    )
  ) {
    return "new";
  }
  if (
    locators.some((value) =>
      /(?:current|old|existing|previous).*(?:password|passwd|passphrase)|(?:password|passwd|passphrase)(?:current|old)|当前密码|旧密码|原密码/.test(
        value,
      ),
    )
  ) {
    return "current";
  }
  return undefined;
}

/** Resolve the Kee repeated-password case within a submitted form, in DOM order. */
export function getKeeSubmittedPasswords(
  fields: AutofillField[],
): { password: string; newPassword: string } | undefined {
  const filled = fields.filter((field) => !field.disabled && field.value);
  const current = filled.find((field) => getKeePasswordRole(field) === "current");
  const next = filled.find((field) => getKeePasswordRole(field) === "new");
  const confirmation = filled.find((field) => getKeePasswordRole(field) === "confirmation");
  if (confirmation && next && confirmation.value !== next.value) {
    return { password: "", newPassword: "" };
  }
  if (next) {
    return { password: current?.value ?? "", newPassword: next.value ?? "" };
  }

  // Kee takes the first matching pair. Require a unique old value before identifying a change.
  const pair = filled.find((field, index) =>
    filled.slice(index + 1).some((other) => field.value === other.value),
  );
  if (!pair || current?.value === pair.value) {
    return confirmation ? { password: "", newPassword: "" } : undefined;
  }
  const remaining = filled.filter((field) => field.value !== pair.value);
  if (filled.length === 2 || remaining.length <= 1 || current) {
    return { password: current?.value ?? remaining[0]?.value ?? "", newPassword: pair.value ?? "" };
  }
  return undefined;
}
