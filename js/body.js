const CancerBody = {
  selectedRegion: "",

  regionMap: {
    brain: [
      "brain",
      "brain_spinal_cord",
      "peripheral_nerve"
    ],

    thyroid: ["thyroid"],

    lung: [
      "lung",
      "pleura",
      "thymus"
    ],

    breast: ["breast"],

    liver: [
      "liver",
      "bile_duct"
    ],

    stomach: [
      "stomach",
      "gastrointestinal_tract"
    ],

    pancreas: ["pancreas"],

    kidney: [
      "kidney",
      "adrenal"
    ],

    intestine: [
      "intestine",
      "gastrointestinal_tract"
    ],

    urinary_bladder: [
      "urinary_bladder"
    ],

    uterus: [
      "uterus",
      "cervix",
      "soft_tissue_uterus"
    ],

    ovary: ["ovary"]
  },

  init() {
    this.organRegions =
      document.querySelectorAll(".body-hotspot");

    this.organTooltip =
      document.getElementById("organTooltip");

    this.atlasMessage =
      document.getElementById("atlasMessage");

    this.clearButton =
      document.getElementById("clearOrganButton");

    this.bindEvents();
  },

  bindEvents() {
    this.organRegions.forEach(organ => {
      organ.addEventListener(
        "mouseenter",
        event => {
          this.showTooltip(event);
        }
      );

      organ.addEventListener(
        "mousemove",
        event => {
          this.moveTooltip(event);
        }
      );

      organ.addEventListener(
        "mouseleave",
        () => {
          this.hideTooltip();
        }
      );

      organ.addEventListener(
        "click",
        () => {
          this.selectRegion(
            organ.dataset.region
          );
        }
      );
    });

    this.clearButton?.addEventListener(
      "click",
      () => {
        this.clearSelection();
      }
    );
  },

  selectRegion(region) {
    this.selectedRegion = region;

    /*
      وقتی روی عضو بدن کلیک می‌شود،
      فیلتر گروه به All cancers برمی‌گردد.
      در نتیجه Brain همیشه تمام سرطان‌های Brain را نشان می‌دهد.
    */
    if (window.CancerSearch) {
      CancerSearch.resetGroupOnly();
    }

    this.updateHotspotClasses();

    if (this.atlasMessage) {
      this.atlasMessage.textContent =
        `${this.formatRegion(region)} selected`;
    }

    if (window.CancerSearch) {
      CancerSearch.applyFilters();
    } else {
      const cancers =
        this.getCancersForVisualRegion(region);

      CancerUI.renderRegionResults(
        region,
        cancers
      );
    }

    CancerUI.resetDetails();
  },

  updateHotspotClasses() {
    this.organRegions.forEach(organ => {
      const isSelected =
        organ.dataset.region ===
        this.selectedRegion;

      organ.classList.toggle(
        "active",
        isSelected
      );

      organ.classList.toggle(
        "dimmed",
        Boolean(this.selectedRegion) &&
        !isSelected
      );
    });
  },

  getMappedRegions(region) {
    return (
      this.regionMap[region] ||
      [region]
    );
  },

  getSelectedDataRegions() {
    if (!this.selectedRegion) {
      return [];
    }

    return this.getMappedRegions(
      this.selectedRegion
    );
  },

  getCancersForVisualRegion(region) {
    const mappedRegions =
      this.getMappedRegions(region);

    return CancerData
      .getAll()
      .filter(cancer => {
        const primaryRegion =
          CancerData.normalizeRegion(
            cancer.region
          );

        const additionalRegions =
          (
            cancer.additionalRegions ||
            []
          ).map(item =>
            CancerData.normalizeRegion(item)
          );

        return (
          mappedRegions.includes(
            primaryRegion
          ) ||
          additionalRegions.some(item =>
            mappedRegions.includes(item)
          )
        );
      });
  },

  clearSelection(renderResults = true) {
    this.selectedRegion = "";

    this.updateHotspotClasses();

    if (this.atlasMessage) {
      this.atlasMessage.textContent =
        "Select a body region";
    }

    if (renderResults) {
      if (window.CancerSearch) {
        CancerSearch.applyFilters();
      } else {
        CancerUI.renderAllResults(
          CancerData.getAll()
        );
      }
    }

    CancerUI.resetDetails();
  },

  showTooltip(event) {
    if (!this.organTooltip) {
      return;
    }

    const region =
      event.currentTarget.dataset.region;

    const label =
      event.currentTarget.dataset.label ||
      this.formatRegion(region);

    /*
      تعداد داخل Tooltip دقیقاً بر اساس
      فیلترهای فعلی محاسبه می‌شود.
    */
    const filteredCancers =
      window.CancerSearch
        ? CancerSearch.getFilteredResults({
            regionOverride: region
          })
        : this.getCancersForVisualRegion(
            region
          );

    this.organTooltip.innerHTML = `
      <strong>${label}</strong>
      <span>
        ${filteredCancers.length}
        cancer record${
          filteredCancers.length === 1
            ? ""
            : "s"
        }
      </span>
    `;

    this.organTooltip.style.display =
      "block";

    this.moveTooltip(event);
  },

  moveTooltip(event) {
    if (!this.organTooltip) {
      return;
    }

    const gap = 16;

    let left =
      event.clientX + gap;

    let top =
      event.clientY + gap;

    const width =
      this.organTooltip.offsetWidth;

    const height =
      this.organTooltip.offsetHeight;

    if (
      left + width >
      window.innerWidth - 12
    ) {
      left =
        event.clientX -
        width -
        gap;
    }

    if (
      top + height >
      window.innerHeight - 12
    ) {
      top =
        event.clientY -
        height -
        gap;
    }

    this.organTooltip.style.left =
      `${left}px`;

    this.organTooltip.style.top =
      `${top}px`;
  },

  hideTooltip() {
    if (!this.organTooltip) {
      return;
    }

    this.organTooltip.style.display =
      "none";
  },

  formatRegion(region) {
    return String(region)
      .replaceAll("_", " ")
      .replace(
        /\b\w/g,
        letter =>
          letter.toUpperCase()
      );
  }
};

window.CancerBody = CancerBody;