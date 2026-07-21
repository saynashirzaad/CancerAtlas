class CancerDataStore {
  constructor() {
    this.cancers = [];
    this.loaded = false;
    this.error = null;
  }

  async load(url = "data/cancers.json") {
    try {
      const response = await fetch(url);

      if (!response.ok) {
        throw new Error(
          `Could not load cancer data. HTTP status: ${response.status}`
        );
      }

      const rawData = await response.json();

      if (!Array.isArray(rawData)) {
        throw new Error(
          "The cancers.json file must contain an array."
        );
      }

      this.cancers = rawData
        .map(cancer => this.normalize(cancer))
        .filter(cancer => cancer.name);

      this.loaded = true;
      this.error = null;

      console.log(
        `Cancer Atlas: ${this.cancers.length} cancer records loaded.`
      );

      return this.cancers;
    } catch (error) {
      this.loaded = false;
      this.error = error;

      console.error(
        "Cancer Atlas data-loading error:",
        error
      );

      throw error;
    }
  }

  normalize(cancer) {
    return {
      id:
        this.cleanText(cancer.id) ||
        this.createId(
          cancer.name || cancer.tumourName
        ),

      name: this.cleanText(
        cancer.name || cancer.tumourName
      ),

      tumourName: this.cleanText(
        cancer.tumourName || cancer.name
      ),

      displayName: this.cleanText(
        cancer.name || cancer.tumourName
      ),

      organ: this.cleanText(cancer.organ),

      region: this.normalizeRegion(
        cancer.region || cancer.bodyRegion
      ),

      additionalRegions: this.cleanArray(
        cancer.additionalRegions
      ),

      group: this.cleanText(cancer.group),

      recordLevel: this.cleanText(
        cancer.recordLevel
      ),

      parentCancer: this.cleanText(
        cancer.parentCancer
      ),

      namingBasis: this.cleanText(
        cancer.namingBasis
      ),

      svgId: this.cleanText(cancer.svgId),

      lineage: this.cleanText(cancer.lineage),

      histology: this.cleanText(
        cancer.histology
      ),

      hormonalCategory: this.cleanText(
        cancer.hormonalCategory
      ),

      hormoneReceptor: this.cleanText(
        cancer.hormoneReceptor
      ),

      cellOfOrigin: this.cleanText(
        cancer.cellOfOrigin
      ),

      differentiation: this.cleanText(
        cancer.differentiation
      ),

      molecularlyDefined: this.cleanText(
        cancer.molecularlyDefined
      ),

      definingGenes: this.cleanArray(
        cancer.definingGenes
      ),

      definingAlteration: this.cleanText(
        cancer.definingAlteration
      ),

      alterationType: this.cleanText(
        cancer.alterationType
      ),

      commonMutations: this.cleanArray(
        cancer.commonMutations
      ),

      clinicalBehaviour: this.cleanText(
        cancer.clinicalBehaviour
      ),

      metastaticSites: this.cleanArray(
        cancer.metastaticSites
      ),

      inheritancePattern: this.cleanText(
        cancer.inheritancePattern
      ),

      sexPredilection: this.cleanText(
        cancer.sexPredilection
      ),

      virusAssociation: this.cleanText(
        cancer.virusAssociation
      ),

      classificationNotes: this.cleanText(
        cancer.classificationNotes
      ),

      reviewStatus: this.cleanText(
        cancer.reviewStatus
      ),

      reviewNotes: this.cleanText(
        cancer.reviewNotes
      ),

      scientificReviewDate: this.cleanText(
        cancer.scientificReviewDate
      ),

      sources: this.cleanArray(
        cancer.sources
      ),

      evidenceSummary: this.cleanText(
        cancer.evidenceSummary
      ),

      changesMade: this.cleanText(
        cancer.changesMade
      )
    };
  }

  cleanText(value) {
    if (
      value === null ||
      value === undefined
    ) {
      return "";
    }

    return String(value).trim();
  }

  cleanArray(value) {
    if (!value) {
      return [];
    }

    if (Array.isArray(value)) {
      return value
        .map(item => this.cleanText(item))
        .filter(Boolean);
    }

    return String(value)
      .split(";")
      .map(item => item.trim())
      .filter(Boolean);
  }

  normalizeRegion(value) {
    return this.cleanText(value)
      .toLowerCase()
      .replaceAll(" ", "_")
      .replaceAll("-", "_");
  }

  createId(value) {
    return this.cleanText(value)
      .toLowerCase()
      .replaceAll("::", "-")
      .replaceAll("/", "-")
      .replaceAll("_", "-")
      .replaceAll(" ", "-")
      .replaceAll(",", "")
      .replaceAll("(", "")
      .replaceAll(")", "")
      .replace(/[^a-z0-9-]/g, "");
  }

  getAll() {
    return [...this.cancers];
  }

  getById(id) {
    return (
      this.cancers.find(
        cancer => cancer.id === id
      ) || null
    );
  }

  getByName(name) {
    const normalizedName =
      this.cleanText(name).toLowerCase();

    return (
      this.cancers.find(
        cancer =>
          cancer.name.toLowerCase() ===
          normalizedName
      ) || null
    );
  }

  getByRegion(region) {
    const normalizedRegion =
      this.normalizeRegion(region);

    return this.cancers.filter(
      cancer =>
        cancer.region === normalizedRegion ||
        cancer.additionalRegions
          .map(item =>
            this.normalizeRegion(item)
          )
          .includes(normalizedRegion)
    );
  }

  getByGroup(group) {
    const normalizedGroup =
      this.cleanText(group).toLowerCase();

    return this.cancers.filter(
      cancer =>
        cancer.group.toLowerCase() ===
        normalizedGroup
    );
  }

  getByRecordLevel(recordLevel) {
    const normalizedLevel =
      this.cleanText(recordLevel)
        .toLowerCase();

    return this.cancers.filter(
      cancer =>
        cancer.recordLevel
          .toLowerCase() ===
        normalizedLevel
    );
  }

  getReviewed() {
    return this.cancers.filter(
      cancer =>
        cancer.reviewStatus
          .toLowerCase() === "correct"
    );
  }

  getPendingReview() {
    return this.cancers.filter(
      cancer =>
        cancer.reviewStatus
          .toLowerCase() !== "correct"
    );
  }

  getRegions() {
    return [
      ...new Set(
        this.cancers
          .map(cancer => cancer.region)
          .filter(Boolean)
      )
    ].sort();
  }

  getGroups() {
    return [
      ...new Set(
        this.cancers
          .map(cancer => cancer.group)
          .filter(Boolean)
      )
    ].sort();
  }

  getGenes() {
    const genes = this.cancers.flatMap(
      cancer => [
        ...cancer.commonMutations,
        ...cancer.definingGenes
      ]
    );

    return [
      ...new Set(genes.filter(Boolean))
    ].sort();
  }

  search(query) {
    const normalizedQuery =
      this.cleanText(query).toLowerCase();

    if (!normalizedQuery) {
      return this.getAll();
    }

    return this.cancers.filter(cancer => {
      const searchableFields = [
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
        ...cancer.commonMutations,
        ...cancer.definingGenes,
        ...cancer.metastaticSites
      ];

      return searchableFields
        .filter(Boolean)
        .join(" ")
        .toLowerCase()
        .includes(normalizedQuery);
    });
  }

  filter({
    region = "",
    group = "",
    query = "",
    molecularlyDefined = "",
    reviewStatus = ""
  } = {}) {
    let results = this.getAll();

    if (region) {
      const normalizedRegion =
        this.normalizeRegion(region);

      results = results.filter(
        cancer =>
          cancer.region ===
          normalizedRegion
      );
    }

    if (group && group !== "all") {
      const normalizedGroup =
        this.cleanText(group)
          .toLowerCase();

      results = results.filter(
        cancer =>
          cancer.group.toLowerCase() ===
          normalizedGroup
      );
    }

    if (query) {
      const matchingIds = new Set(
        this.search(query).map(
          cancer => cancer.id
        )
      );

      results = results.filter(
        cancer =>
          matchingIds.has(cancer.id)
      );
    }

    if (molecularlyDefined) {
      const molecularFilter =
        this.cleanText(
          molecularlyDefined
        ).toLowerCase();

      results = results.filter(
        cancer =>
          cancer.molecularlyDefined
            .toLowerCase()
            .includes(molecularFilter)
      );
    }

    if (reviewStatus) {
      const normalizedStatus =
        this.cleanText(reviewStatus)
          .toLowerCase();

      results = results.filter(
        cancer =>
          cancer.reviewStatus
            .toLowerCase() ===
          normalizedStatus
      );
    }

    return results;
  }

  getStatistics() {
    const reviewed =
      this.getReviewed().length;

    return {
      totalCancers: this.cancers.length,
      totalRegions: this.getRegions().length,
      totalGroups: this.getGroups().length,
      totalGenes: this.getGenes().length,
      reviewedRecords: reviewed,
      pendingRecords:
        this.cancers.length - reviewed
    };
  }
}

window.CancerData =
  new CancerDataStore();