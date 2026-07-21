const CancerSearch = {
  query: "",
  selectedGroup: "all",
  molecularFilter: "",
  reviewFilter: "",

  init() {
    this.searchInput =
      document.getElementById(
        "searchInput"
      );

    this.groupButtons =
      document.querySelectorAll(
        ".group-filter"
      );

    this.resetButton =
      document.getElementById(
        "resetButton"
      );

    this.molecularSelect =
      document.getElementById(
        "molecularFilter"
      );

    this.reviewSelect =
      document.getElementById(
        "reviewFilter"
      );

    this.bindEvents();
  },

  bindEvents() {
    this.searchInput?.addEventListener(
      "input",
      event => {
        this.query =
          event.target.value.trim();

        this.applyFilters();
      }
    );

    this.groupButtons.forEach(button => {
      button.addEventListener(
        "click",
        () => {
          this.selectedGroup =
            button.dataset.group ||
            "all";

          this.updateGroupButtons();

          /*
            انتخاب گروه، انتخاب عضو را پاک می‌کند.
            این مانع ترکیب گیج‌کننده Brain + Breast می‌شود.
          */
          if (window.CancerBody) {
            CancerBody.clearSelection(
              false
            );
          }

          this.applyFilters();
        }
      );
    });

    this.molecularSelect
      ?.addEventListener(
        "change",
        event => {
          this.molecularFilter =
            event.target.value;

          this.applyFilters();
        }
      );

    this.reviewSelect
      ?.addEventListener(
        "change",
        event => {
          this.reviewFilter =
            event.target.value;

          this.applyFilters();
        }
      );

    this.resetButton?.addEventListener(
      "click",
      () => {
        this.reset();
      }
    );
  },

  resetGroupOnly() {
    this.selectedGroup = "all";
    this.updateGroupButtons();
  },

  updateGroupButtons() {
    this.groupButtons.forEach(button => {
      button.classList.toggle(
        "active",
        button.dataset.group ===
          this.selectedGroup
      );
    });
  },

  getFilteredResults({
    regionOverride = null
  } = {}) {
    let results =
      CancerData.getAll();

    const visualRegion =
      regionOverride ??
      window.CancerBody
        ?.selectedRegion ??
      "";

    if (visualRegion) {
      const mappedRegions =
        CancerBody.getMappedRegions(
          visualRegion
        );

      results = results.filter(
        cancer => {
          const primaryRegion =
            CancerData.normalizeRegion(
              cancer.region
            );

          const additionalRegions =
            (
              cancer.additionalRegions ||
              []
            ).map(item =>
              CancerData.normalizeRegion(
                item
              )
            );

          return (
            mappedRegions.includes(
              primaryRegion
            ) ||
            additionalRegions.some(item =>
              mappedRegions.includes(item)
            )
          );
        }
      );
    }

    if (
      this.selectedGroup !== "all"
    ) {
      const group =
        this.selectedGroup.toLowerCase();

      results = results.filter(
        cancer =>
          cancer.group
            .toLowerCase() === group
      );
    }

    if (this.query) {
      const query =
        this.query.toLowerCase();

      results = results.filter(
        cancer => {
          const searchableText = [
            cancer.name,
            cancer.tumourName,
            cancer.organ,
            cancer.region,
            cancer.group,
            cancer.recordLevel,
            cancer.parentCancer,
            cancer.lineage,
            cancer.histology,
            cancer.hormonalCategory,
            cancer.hormoneReceptor,
            cancer.cellOfOrigin,
            cancer.molecularlyDefined,
            cancer.definingAlteration,
            cancer.clinicalBehaviour,
            cancer.inheritancePattern,
            cancer.sexPredilection,
            cancer.virusAssociation,
            cancer.classificationNotes,
            ...(
              cancer.commonMutations ||
              []
            ),
            ...(
              cancer.definingGenes ||
              []
            ),
            ...(
              cancer.metastaticSites ||
              []
            )
          ]
            .filter(Boolean)
            .join(" ")
            .toLowerCase();

          return searchableText.includes(
            query
          );
        }
      );
    }

    if (this.molecularFilter) {
      results = results.filter(
        cancer => {
          const value =
            (
              cancer.molecularlyDefined ||
              ""
            ).toLowerCase();

          if (
            this.molecularFilter ===
            "yes"
          ) {
            return value.startsWith(
              "yes"
            );
          }

          if (
            this.molecularFilter ===
            "no"
          ) {
            return value.startsWith(
              "no"
            );
          }

          return true;
        }
      );
    }

    if (this.reviewFilter) {
      results = results.filter(
        cancer => {
          const status =
            (
              cancer.reviewStatus ||
              ""
            ).toLowerCase();

          if (
            this.reviewFilter ===
            "correct"
          ) {
            return status === "correct";
          }

          if (
            this.reviewFilter ===
            "pending"
          ) {
            return status !== "correct";
          }

          return true;
        }
      );
    }

    return results;
  },

  applyFilters() {
    const results =
      this.getFilteredResults();

    const selectedRegion =
      window.CancerBody
        ?.selectedRegion ||
      "";

    if (selectedRegion) {
      CancerUI.renderRegionResults(
        selectedRegion,
        results
      );
    } else {
      CancerUI.renderAllResults(
        results,
        this.selectedGroup,
        this.query
      );
    }

    CancerUI.resetDetails();
  },

  reset() {
    this.query = "";
    this.selectedGroup = "all";
    this.molecularFilter = "";
    this.reviewFilter = "";

    if (this.searchInput) {
      this.searchInput.value = "";
    }

    if (this.molecularSelect) {
      this.molecularSelect.value = "";
    }

    if (this.reviewSelect) {
      this.reviewSelect.value = "";
    }

    this.updateGroupButtons();

    if (window.CancerBody) {
      CancerBody.clearSelection(
        false
      );
    }

    CancerUI.renderAllResults(
      CancerData.getAll(),
      "all",
      ""
    );

    CancerUI.resetDetails();
  }
};

window.CancerSearch = CancerSearch;