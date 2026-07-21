document.addEventListener(
  "DOMContentLoaded",
  async () => {
    CancerUI.init();
    CancerUI.showLoading();

    try {
      await CancerData.load();

      CancerBody.init();
      CancerSearch.init();
      CancerCompare.init();

      CancerUI.renderAllResults(
        CancerData.getAll(),
        "all",
        ""
      );

      console.log(
        "Cancer Atlas started successfully."
      );
    } catch (error) {
      console.error(
        "Cancer Atlas could not start:",
        error
      );

      CancerUI.showError(
        "Cancer data could not be loaded."
      );
    }
  }
);