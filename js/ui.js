const CancerUI = {
  elements: {},
  currentCancer: null,

  groupColors: {
    "Female reproductive & breast": "#ec5b9d",
    "Digestive system": "#ed8b2c",
    "Respiratory system": "#48a9df",
    "Urinary system": "#36c3cf",
    "Nervous system": "#9473df",
    "Endocrine system": "#f3c84d",
    "Bone & soft tissue": "#9e7ce3",
    "Head & neck": "#f48a9b",
    "Male reproductive system": "#4aa4dd",
    Eye: "#ead95a",
    Skin: "#d95d80"
  },

  init() {
    this.elements = {
      cancerList:
        document.getElementById("cancerList"),

      regionTitle:
        document.getElementById("regionTitle"),

      regionCount:
        document.getElementById("regionCount"),

      regionDescription:
        document.getElementById("regionDescription"),

      regionIcon:
        document.getElementById("regionIcon"),

      detailsEmpty:
        document.getElementById("detailsEmpty"),

      cancerDetails:
        document.getElementById("cancerDetails"),

      detailName:
        document.getElementById("detailName"),

      detailGroup:
        document.getElementById("detailGroup"),

      detailLevel:
        document.getElementById("detailLevel"),

      detailIcon:
        document.getElementById("detailIcon"),

      detailOrgan:
        document.getElementById("detailOrgan"),

      detailHistology:
        document.getElementById("detailHistology"),

      detailCellOrigin:
        document.getElementById("detailCellOrigin"),

      detailDifferentiation:
        document.getElementById("detailDifferentiation"),

      detailHormonal:
        document.getElementById("detailHormonal"),

      detailHormoneReceptor:
        document.getElementById("detailHormoneReceptor"),

      detailMolecular:
        document.getElementById("detailMolecular"),

      detailSex:
        document.getElementById("detailSex"),

      detailInheritance:
        document.getElementById("detailInheritance"),

      detailVirus:
        document.getElementById("detailVirus"),

      detailClassification:
        document.getElementById("detailClassification"),

      detailGenes:
        document.getElementById("detailGenes"),

      molecularDefined:
        document.getElementById("molecularDefined"),

      molecularAlterationType:
        document.getElementById("molecularAlterationType"),

      molecularAlteration:
        document.getElementById("molecularAlteration"),

      molecularNamingBasis:
        document.getElementById("molecularNamingBasis"),

      molecularDefiningGenes:
        document.getElementById("molecularDefiningGenes"),

      molecularMutations:
        document.getElementById("molecularMutations"),

      molecularEvidence:
        document.getElementById("molecularEvidence"),

      detailMetastasis:
        document.getElementById("detailMetastasis"),

      metastasisBehaviour:
        document.getElementById("metastasisBehaviour"),

      metastasisOrgan:
        document.getElementById("metastasisOrgan"),

      metastasisRegion:
        document.getElementById("metastasisRegion"),

      referenceReviewStatus:
        document.getElementById("referenceReviewStatus"),

      referenceReviewDate:
        document.getElementById("referenceReviewDate"),

      referenceReviewNotes:
        document.getElementById("referenceReviewNotes"),

      referenceChanges:
        document.getElementById("referenceChanges"),

      referenceLinks:
        document.getElementById("referenceLinks")
    };

    this.initTabs();
  },

  initTabs() {
    const tabs =
      document.querySelectorAll(".detail-tab");

    tabs.forEach(tab => {
      tab.addEventListener("click", () => {
        this.openTab(tab.dataset.tab);
      });
    });
  },

 openTab(tabName) {
  const tabs =
    document.querySelectorAll(".detail-tab");

  const panels =
    document.querySelectorAll(
      ".detail-tab-panel"
    );

  tabs.forEach(tab => {
    const isActive =
      tab.dataset.tab === tabName;

    tab.classList.toggle(
      "active",
      isActive
    );

    tab.setAttribute(
      "aria-selected",
      String(isActive)
    );
  });

  panels.forEach(panel => {
    const isActive =
      panel.dataset.panel === tabName;

    panel.classList.toggle(
      "active",
      isActive
    );

    panel.hidden = !isActive;
  });
},

  renderCancerItems(cancers) {
    const list =
      this.elements.cancerList;

    list.innerHTML = "";

    if (!cancers.length) {
      list.innerHTML = `
        <div class="empty-result">
          No cancer records found.
        </div>
      `;

      return;
    }

    cancers.forEach(cancer => {
      const button =
        document.createElement("button");

      button.className =
        "cancer-list-item";

      const color =
        this.groupColors[cancer.group] ||
        "#ec5b9d";

      button.innerHTML = `
        <span class="cancer-list-item-name">

          <span
            class="cancer-dot"
            style="background:${color}"
          ></span>

          <span class="cancer-name-text">
            ${this.escapeHtml(cancer.name)}
          </span>

        </span>

        <span class="cancer-arrow">›</span>
      `;

      button.addEventListener(
        "click",
        () => {
          document
            .querySelectorAll(
              ".cancer-list-item"
            )
            .forEach(item => {
              item.classList.remove(
                "active"
              );
            });

          button.classList.add("active");

          this.showCancerDetails(cancer);
        }
      );

      list.appendChild(button);
    });
  },

  renderAllResults(
    cancers,
    selectedGroup = "all",
    query = ""
  ) {
    if (selectedGroup !== "all") {
      this.elements.regionTitle.textContent =
        selectedGroup;

      this.elements.regionDescription.textContent =
        "Showing cancers from the selected cancer group.";
    } else if (query) {
      this.elements.regionTitle.textContent =
        "Search results";

      this.elements.regionDescription.textContent =
        `Results matching “${query}”.`;
    } else {
      this.elements.regionTitle.textContent =
        "All cancers";

      this.elements.regionDescription.textContent =
        "Select a body region, cancer group, or search term.";
    }

    this.elements.regionCount.textContent =
      `${cancers.length} cancer record${
        cancers.length === 1 ? "" : "s"
      }`;

    this.elements.regionIcon.textContent =
      "✦";

    this.renderCancerItems(cancers);
  },

  renderRegionResults(
    region,
    cancers
  ) {
    const formattedRegion =
      this.formatRegion(region);

    this.elements.regionTitle.textContent =
      formattedRegion;

    this.elements.regionCount.textContent =
      `${cancers.length} cancer${
        cancers.length === 1 ? "" : "s"
      } found in this region`;

    this.elements.regionDescription.textContent =
      cancers.length
        ? `Showing cancer records associated with the ${formattedRegion} region.`
        : `No records match the current filters for the ${formattedRegion} region.`;

    this.elements.regionIcon.textContent =
      this.getRegionIcon(region);

    this.renderCancerItems(cancers);
  },

  showCancerDetails(cancer) {
    this.currentCancer = cancer;

    this.elements.detailsEmpty.classList.add(
      "hidden"
    );

    this.elements.cancerDetails.classList.remove(
      "hidden"
    );

    this.openTab("overview");

    const fallback = "Not specified";

    this.elements.detailName.textContent =
      cancer.name || fallback;

    this.elements.detailGroup.textContent =
      cancer.group || fallback;

    this.elements.detailLevel.textContent =
      cancer.recordLevel || fallback;

    this.elements.detailIcon.textContent =
      this.getRegionIcon(cancer.region);

    this.elements.detailIcon.style.background =
      this.groupColors[cancer.group] ||
      "#a96cff";

    // Overview
    this.elements.detailOrgan.textContent =
      cancer.organ || fallback;

    this.elements.detailHistology.textContent =
      cancer.histology || fallback;

    this.elements.detailCellOrigin.textContent =
      cancer.cellOfOrigin || fallback;

    this.elements.detailDifferentiation.textContent =
      cancer.differentiation || fallback;

    this.elements.detailHormonal.textContent =
      cancer.hormonalCategory || fallback;

    this.elements.detailHormoneReceptor.textContent =
      cancer.hormoneReceptor || fallback;

    this.elements.detailMolecular.textContent =
      cancer.molecularlyDefined || fallback;

    this.elements.detailSex.textContent =
      cancer.sexPredilection || fallback;

    this.elements.detailInheritance.textContent =
      cancer.inheritancePattern || fallback;

    this.elements.detailVirus.textContent =
      cancer.virusAssociation || fallback;

    this.elements.detailClassification.textContent =
      cancer.classificationNotes ||
      fallback;

    this.renderTags(
      this.elements.detailGenes,
      cancer.commonMutations,
      "gene-tag"
    );

    // Molecular
    this.elements.molecularDefined.textContent =
      cancer.molecularlyDefined ||
      fallback;

    this.elements.molecularAlterationType.textContent =
      cancer.alterationType ||
      fallback;

    this.elements.molecularAlteration.textContent =
      cancer.definingAlteration ||
      fallback;

    this.elements.molecularNamingBasis.textContent =
      cancer.namingBasis ||
      fallback;

    this.renderTags(
      this.elements.molecularDefiningGenes,
      cancer.definingGenes,
      "gene-tag"
    );

    this.renderTags(
      this.elements.molecularMutations,
      cancer.commonMutations,
      "gene-tag"
    );

    this.elements.molecularEvidence.textContent =
      cancer.evidenceSummary ||
      fallback;

    // Metastasis
    this.renderTags(
      this.elements.detailMetastasis,
      cancer.metastaticSites,
      "metastasis-item"
    );

    this.elements.metastasisBehaviour.textContent =
      cancer.clinicalBehaviour ||
      fallback;

    this.elements.metastasisOrgan.textContent =
      cancer.organ || fallback;

    this.elements.metastasisRegion.textContent =
      this.formatRegion(
        cancer.region || fallback
      );

    // References
    this.elements.referenceReviewStatus.textContent =
      cancer.reviewStatus ||
      "Review pending";

    this.elements.referenceReviewStatus.classList.toggle(
      "reviewed",
      (
        cancer.reviewStatus || ""
      ).toLowerCase() === "correct"
    );

    this.elements.referenceReviewStatus.classList.toggle(
      "pending",
      (
        cancer.reviewStatus || ""
      ).toLowerCase() !== "correct"
    );

    this.elements.referenceReviewDate.textContent =
      cancer.scientificReviewDate
        ? `Reviewed: ${cancer.scientificReviewDate}`
        : "Review date not available";

    this.elements.referenceReviewNotes.textContent =
      cancer.reviewNotes ||
      fallback;

    this.elements.referenceChanges.textContent =
      cancer.changesMade ||
      fallback;

    this.renderReferences(
      cancer.sources
    );
  },

  renderTags(
    container,
    values,
    className
  ) {
    container.innerHTML = "";

    const items =
      Array.isArray(values) &&
      values.length
        ? values
        : ["Not specified"];

    items.forEach(value => {
      const tag =
        document.createElement("span");

      tag.className = className;
      tag.textContent = value;

      container.appendChild(tag);
    });
  },

  renderReferences(sources) {
    const container =
      this.elements.referenceLinks;

    container.innerHTML = "";

    if (
      !Array.isArray(sources) ||
      !sources.length
    ) {
      container.innerHTML = `
        <div class="empty-reference">
          No references have been added for this record yet.
        </div>
      `;

      return;
    }

    sources.forEach((source, index) => {
      const link =
        document.createElement("a");

      link.className =
        "reference-link";

      link.href = source;
      link.target = "_blank";
      link.rel = "noopener noreferrer";

      link.innerHTML = `
        <span class="reference-number">
          ${index + 1}
        </span>

        <span class="reference-text">
          ${this.escapeHtml(
            this.getSourceName(source)
          )}
        </span>

        <span class="reference-arrow">
          ↗
        </span>
      `;

      container.appendChild(link);
    });
  },

  getSourceName(url) {
    try {
      const parsedUrl =
        new URL(url);

      return parsedUrl.hostname.replace(
        "www.",
        ""
      );
    } catch {
      return url;
    }
  },

  resetDetails() {
    this.currentCancer = null;

    this.elements.detailsEmpty.classList.remove(
      "hidden"
    );

    this.elements.cancerDetails.classList.add(
      "hidden"
    );

    this.openTab("overview");
  },

  showLoading() {
    this.elements.cancerList.innerHTML = `
      <div class="empty-result">
        Loading cancer data...
      </div>
    `;
  },

  showError(message) {
    this.elements.cancerList.innerHTML = `
      <div class="empty-result">
        ${this.escapeHtml(message)}
      </div>
    `;
  },

  getRegionIcon(region) {
    const icons = {
      brain: "◉",
      lung: "◌",
      breast: "●",
      liver: "◒",
      stomach: "◔",
      pancreas: "▬",
      intestine: "▧",
      kidney: "◖",
      thyroid: "◆",
      urinary_bladder: "◉",
      uterus: "◆",
      ovary: "●"
    };

    return icons[region] || "✦";
  },

  formatRegion(region) {
    return String(region || "")
      .replaceAll("_", " ")
      .replace(
        /\b\w/g,
        letter =>
          letter.toUpperCase()
      );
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

window.CancerUI = CancerUI;