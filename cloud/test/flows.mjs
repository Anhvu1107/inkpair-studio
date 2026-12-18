export const flows = [
  async (page, click, see) => {
    await page.getByLabel("Text HEX").waitFor();
    await click("Fix contrast");
    await see("Pass");
    await click("Save pair");
    await see("5 / 30");
    await click("Swap colors");
  },
];
