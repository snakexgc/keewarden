export default {
  meta: {
    type: "problem",
    docs: {
      description: "Disallow literal text inside Angular dialog titles.",
    },
    messages: {
      literalTitle: "Use an i18n message for dialog titles instead of literal text.",
    },
    schema: [],
  },
  create(context) {
    return {
      Text(node) {
        if (!node.value.trim()) {
          return;
        }

        const insideDialogTitle = context.sourceCode
          .getAncestors(node)
          .some((ancestor) => ancestor.attributes?.some(({ name }) => name === "bitDialogTitle"));

        if (insideDialogTitle) {
          context.report({ node, messageId: "literalTitle" });
        }
      },
    };
  },
};
