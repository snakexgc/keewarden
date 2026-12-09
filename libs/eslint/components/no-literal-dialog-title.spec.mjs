import { RuleTester } from "@typescript-eslint/rule-tester";

import rule from "./no-literal-dialog-title.mjs";

const ruleTester = new RuleTester({
  languageOptions: {
    parser: require("@angular-eslint/template-parser"),
  },
});

ruleTester.run("no-literal-dialog-title", rule.default, {
  valid: [
    '<span bitDialogTitle>{{ "selfHostedEnvironment" | i18n }}</span>',
    "<ng-template bitDialogTitle><strong>{{ title }}</strong></ng-template>",
    "<p bitDialogContent>Example Inc.</p>",
  ],
  invalid: [
    {
      code: "<span bitDialogTitle>Self-hosted environment</span>",
      errors: [{ messageId: "literalTitle" }],
    },
    {
      code: "<ng-template bitDialogTitle><strong>Self-hosted environment</strong></ng-template>",
      errors: [{ messageId: "literalTitle" }],
    },
  ],
});
