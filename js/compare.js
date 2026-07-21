const CancerCompare = {
  selectedIds: ["", "", ""],

  init() {
    this.atlasPage =
      document.getElementById("atlasPage");

    this.comparePage =
      document.getElementById("comparePage");

    this.compareEmpty =
      document.getElementById("compareEmpty");

    this.comparisonTable =
      document.getElementById("comparisonTable");

    this.selects = [
      document.getElementById("compareSelect1"),
      document.getElementById("compareSelect2"),
      document.getElementById("compareSelect3")
    ];

    this.clearButton =
      document.getElementById(
        "clearComparisonButton"
      );

    this.closeButton =
      document.getElementById(
        "closeCompareButton"
      );

    this.navigationButton =
      document.querySelector(
        '[data-page="compare"]'
      );

    this.populateSelects();
    this.bindEvents();
  },

  populateSelects() {
    const cancers =
      CancerData.getAll()
        .slice()
        .sort((a, b) =>
          a.name.localeCompare(b.name)
        );

    this.selects.forEach(select => {
      cancers.forEach(cancer => {
        const option =
          document.createElement("option");

        option.value = cancer.id;
        option.textContent = cancer.name;

        select.appendChild(option);
      });
    });
  },

  bindEvents() {
    this.navigationButton
      ?.addEventListener(
        "click",
        () => {
          this.open();
        }
      );

    this.closeButton
      ?.addEventListener(
        "click",
        () => {
          this.close();
        }
      );

    this.clearButton
      ?.addEventListener(
        "click",
        () => {
          this.clear();
        }
      );

    this.selects.forEach(
      (select, index) => {
        select.addEventListener(
          "change",
          event => {
            this.selectedIds[index] =
              event.target.value;

            this.preventDuplicates();
            this.render();
          }
        );
      }
    );
  },

  open() {
    this.atlasPage.classList.add(
      "hidden"
    );

    this.comparePage.classList.remove(
      "hidden"
    );

    document
      .querySelectorAll(
        ".navigation-item"
      )
      .forEach(button => {
        button.classList.remove(
          "active"
        );
      });

    this.navigationButton?.classList.add(
      "active"
    );
  },

  close() {
    this.comparePage.classList.add(
      "hidden"
    );

    this.atlasPage.classList.remove(
      "hidden"
    );

    document
      .querySelectorAll(
        ".navigation-item"
      )
      .forEach(button => {
        button.classList.remove(
          "active"
        );
      });

    document
      .querySelector(
        ".navigation-item"
      )
      ?.classList.add("active");
  },

  clear() {
    this.selectedIds = ["", "", ""];

    this.selects.forEach(select => {
      select.value = "";
    });

    this.preventDuplicates();
    this.render();
  },

  preventDuplicates() {
    const selectedValues =
      this.selectedIds.filter(Boolean);

    this.selects.forEach(
      (select, selectIndex) => {
        Array.from(
          select.options
        ).forEach(option => {
          if (!option.value) {
            option.disabled = false;
            return;
          }

          const isSelectedElsewhere =
            selectedValues.includes(
              option.value
            ) &&
            this.selectedIds[
              selectIndex
            ] !== option.value;

          option.disabled =
            isSelectedElsewhere;
        });
      }
    );
  },

  getSelectedCancers() {
    return this.selectedIds
      .filter(Boolean)
      .map(id =>
        CancerData.getById(id)
      )
      .filter(Boolean);
  },

  render() {
    const cancers =
      this.getSelectedCancers();

    if (cancers.length < 2) {
      this.compareEmpty.classList.remove(
        "hidden"
      );

      this.comparisonTable.classList.add(
        "hidden"
      );

      this.comparisonTable.innerHTML = "";
      return;
    }

    this.compareEmpty.classList.add(
      "hidden"
    );

    this.comparisonTable.classList.remove(
      "hidden"
    );

    const rows = [
      {
        label: "Organ",
        value: cancer =>
          cancer.organ
      },
      {
        label: "Histology",
        value: cancer =>
          cancer.histology
      },
      {
        label: "Record level",
        value: cancer =>
          cancer.recordLevel
      },
      {
        label: "Molecularly defined",
        value: cancer =>
          cancer.molecularlyDefined
      },
      {
        label: "Hormonal category",
        value: cancer =>
          cancer.hormonalCategory
      },
      {
        label: "Cell of origin",
        value: cancer =>
          cancer.cellOfOrigin
      },
      {
        label: "Common mutations",
        value: cancer =>
          this.formatArray(
            cancer.commonMutations
          )
      },
      {
        label: "Defining genes",
        value: cancer =>
          this.formatArray(
            cancer.definingGenes
          )
      },
      {
        label: "Metastatic sites",
        value: cancer =>
          this.formatArray(
            cancer.metastaticSites
          )
      },
      {
        label: "Inheritance",
        value: cancer =>
          cancer.inheritancePattern
      },
      {
        label: "Virus association",
        value: cancer =>
          cancer.virusAssociation
      },
      {
        label: "Review status",
        value: cancer =>
          cancer.reviewStatus
      }
    ];

    this.comparisonTable.innerHTML = `
      <div
        class="comparison-grid"
        style="--compare-columns:${
          cancers.length
        };"
      >
        <div class="comparison-label-cell">
          Feature
        </div>

        ${cancers
          .map(
            cancer => `
              <div class="comparison-cancer-header">
                <span>
                  ${this.escapeHtml(
                    cancer.name
                  )}
                </span>

                <small>
                  ${this.escapeHtml(
                    cancer.group ||
                    "Not specified"
                  )}
                </small>
              </div>
            `
          )
          .join("")}

        ${rows
          .map(
            row => `
              <div class="comparison-label-cell">
                ${row.label}
              </div>

              ${cancers
                .map(
                  cancer => `
                    <div class="comparison-value-cell">
                      ${this.escapeHtml(
                        row.value(cancer) ||
                        "Not specified"
                      )}
                    </div>
                  `
                )
                .join("")}
            `
          )
          .join("")}
      </div>
    `;
  },

  formatArray(values) {
    return Array.isArray(values) &&
      values.length
      ? values.join(", ")
      : "Not specified";
  },

  escapeHtml(value) {
    return String(value ?? "")
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;")
      .replaceAll("'", "&#039;");
  }
};

window.CancerCompare = CancerCompare;
document.addEventListener("DOMContentLoaded", () => {
  const atlasPage = document.getElementById("atlasPage");
  const comparePage = document.getElementById("comparePage");
  const closeCompareButton = document.getElementById("closeCompareButton");

  const navigationItems =
    document.querySelectorAll(".navigation-item[data-page]");

  function showAtlasPage(clickedButton = null) {
    comparePage?.classList.add("hidden");
    atlasPage?.classList.remove("hidden");

    navigationItems.forEach(button => {
      button.classList.remove("active");
    });

    if (clickedButton) {
      clickedButton.classList.add("active");
    } else {
      const bodyAtlasButton =
        document.querySelector(
          '.navigation-item[data-page="atlas"]'
        );

      bodyAtlasButton?.classList.add("active");
    }
  }

  function showComparePage(clickedButton) {
    atlasPage?.classList.add("hidden");
    comparePage?.classList.remove("hidden");

    navigationItems.forEach(button => {
      button.classList.remove("active");
    });

    clickedButton?.classList.add("active");
  }

  navigationItems.forEach(button => {
    button.addEventListener("click", () => {
      const page = button.dataset.page;

      if (page === "compare") {
        showComparePage(button);
      }

      if (page === "atlas") {
        showAtlasPage(button);
      }
    });
  });

  closeCompareButton?.addEventListener("click", () => {
    showAtlasPage();
  });
});