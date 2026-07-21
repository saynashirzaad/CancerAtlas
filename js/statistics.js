"use strict";

/* =========================
   STATISTICS DASHBOARD
========================= */

document.addEventListener("DOMContentLoaded", () => {
  const statisticsPage =
    document.getElementById("statisticsPage");

  const atlasPage =
    document.getElementById("atlasPage");

  const comparePage =
    document.getElementById("comparePage");

  const statisticsButton =
    document.querySelector(
      '.navigation-item[data-page="statistics"]'
    );

  const closeStatisticsButton =
    document.getElementById("closeStatisticsButton");

  const atlasNavigationButtons =
    document.querySelectorAll(
      '.navigation-item[data-page="atlas"]'
    );

  const compareNavigationButton =
    document.querySelector(
      '.navigation-item[data-page="compare"]'
    );

  if (
    !statisticsPage ||
    !atlasPage ||
    !window.CancerData
  ) {
    return;
  }

  function getRecords() {
    return Array.isArray(window.CancerData.cancers)
      ? window.CancerData.cancers
      : [];
  }

  function setText(id, value) {
    const element =
      document.getElementById(id);

    if (element) {
      element.textContent = value;
    }
  }

  function percentage(value, total) {
    if (!total) {
      return 0;
    }

    return Math.round(
      (value / total) * 100
    );
  }

  function setBarWidth(id, value) {
    const element =
      document.getElementById(id);

    if (!element) {
      return;
    }

    requestAnimationFrame(() => {
      element.style.width =
        `${Math.min(value, 100)}%`;
    });
  }

  function countByField(
    records,
    fieldName
  ) {
    return records.reduce(
      (counts, record) => {
        const value = String(
          record[fieldName] || ""
        ).trim();

        if (!value) {
          return counts;
        }

        counts[value] =
          (counts[value] || 0) + 1;

        return counts;
      },
      {}
    );
  }

  function renderGroupBars(records) {
    const container =
      document.getElementById(
        "statisticsGroupBars"
      );

    if (!container) {
      return;
    }

    container.innerHTML = "";

    const groupCounts =
      countByField(records, "group");

    const groups =
      Object.entries(groupCounts)
        .sort((a, b) => b[1] - a[1]);

    if (!groups.length) {
      container.innerHTML = `
        <div class="statistics-empty-message">
          No cancer-group information is available.
        </div>
      `;

      return;
    }

    const largestGroupCount =
      groups[0][1];

    groups.forEach(
      ([groupName, count]) => {
        const relativeWidth =
          Math.round(
            (count / largestGroupCount) * 100
          );

        const totalPercentage =
          percentage(
            count,
            records.length
          );

        const item =
          document.createElement("div");

        item.className =
          "statistics-bar-item";

        item.innerHTML = `
          <div class="statistics-bar-heading">
            <span>${groupName}</span>

            <strong>
              ${count}
              <small>
                (${totalPercentage}%)
              </small>
            </strong>
          </div>

          <div class="statistics-progress-track">
            <span
              class="statistics-progress-fill group-progress-fill"
              style="width: 0%"
            ></span>
          </div>
        `;

        container.appendChild(item);

        const bar =
          item.querySelector(
            ".group-progress-fill"
          );

        requestAnimationFrame(() => {
          bar.style.width =
            `${relativeWidth}%`;
        });
      }
    );
  }

  function renderOrgans(records) {
    const container =
      document.getElementById(
        "statisticsOrganList"
      );

    if (!container) {
      return;
    }

    container.innerHTML = "";

    const organCounts =
      countByField(records, "organ");

    const organs =
      Object.entries(organCounts)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 7);

    if (!organs.length) {
      container.innerHTML = `
        <div class="statistics-empty-message">
          No organ information is available.
        </div>
      `;

      return;
    }

    organs.forEach(
      ([organName, count], index) => {
        const item =
          document.createElement("div");

        item.className =
          "statistics-organ-item";

        item.innerHTML = `
          <span class="statistics-organ-rank">
            ${String(index + 1).padStart(2, "0")}
          </span>

          <span class="statistics-organ-name">
            ${organName}
          </span>

          <strong class="statistics-organ-count">
            ${count}
          </strong>
        `;

        container.appendChild(item);
      }
    );
  }

  function renderStatistics() {
    const records =
      getRecords();

    const total =
      records.length;

    const organCounts =
      countByField(records, "organ");

    const molecularCount =
      records.filter((record) => {
        const value = String(
          record.molecularlyDefined || ""
        )
          .trim()
          .toLowerCase();

        return (
          value === "yes" ||
          value.startsWith("yes ")
        );
      }).length;

    const nonMolecularCount =
      total - molecularCount;

    const reviewedCount =
      records.filter((record) => {
        const value = String(
          record.reviewStatus || ""
        )
          .trim()
          .toLowerCase();

        return (
          value === "correct" ||
          value.includes(
            "reviewed and correct"
          )
        );
      }).length;

    const pendingCount =
      total - reviewedCount;

    const molecularPercent =
      percentage(
        molecularCount,
        total
      );

    const nonMolecularPercent =
      percentage(
        nonMolecularCount,
        total
      );

    const reviewedPercent =
      percentage(
        reviewedCount,
        total
      );

    const pendingPercent =
      percentage(
        pendingCount,
        total
      );

    setText(
      "statTotalCancers",
      total
    );

    setText(
      "statTotalOrgans",
      Object.keys(organCounts).length
    );

    setText(
      "statMolecularCount",
      molecularCount
    );

    setText(
      "statMolecularPercent",
      `${molecularPercent}% of all records`
    );

    setText(
      "statReviewedCount",
      reviewedCount
    );

    setText(
      "statReviewedPercent",
      `${reviewedPercent}% of all records`
    );

    setText(
      "molecularYesCount",
      molecularCount
    );

    setText(
      "molecularNoCount",
      nonMolecularCount
    );

    setText(
      "molecularYesPercent",
      `${molecularPercent}%`
    );

    setText(
      "molecularNoPercent",
      `${nonMolecularPercent}%`
    );

    setText(
      "reviewedRecordsCount",
      reviewedCount
    );

    setText(
      "pendingRecordsCount",
      pendingCount
    );

    setText(
      "reviewedRecordsPercent",
      `${reviewedPercent}%`
    );

    setText(
      "pendingRecordsPercent",
      `${pendingPercent}%`
    );

    setText(
      "footerRecordCount",
      `${total} records`
    );

    setBarWidth(
      "molecularYesBar",
      molecularPercent
    );

    setBarWidth(
      "molecularNoBar",
      nonMolecularPercent
    );

    renderGroupBars(records);
    renderOrgans(records);
  }

  function updateActiveNavigation(
    activeItem
  ) {
    document
      .querySelectorAll(
        ".navigation-item"
      )
      .forEach((item) => {
        item.classList.remove(
          "active"
        );
      });

    if (activeItem) {
      activeItem.classList.add(
        "active"
      );
    }
  }

  function showStatisticsPage() {
    statisticsPage.classList.remove(
      "hidden"
    );

    atlasPage.classList.add(
      "hidden"
    );

    if (comparePage) {
      comparePage.classList.add(
        "hidden"
      );
    }

    updateActiveNavigation(
      statisticsButton
    );

    renderStatistics();
  }

  function showAtlasPage(
    activeButton = null
  ) {
    statisticsPage.classList.add(
      "hidden"
    );

    atlasPage.classList.remove(
      "hidden"
    );

    if (comparePage) {
      comparePage.classList.add(
        "hidden"
      );
    }

    const fallbackAtlasButton =
      document.querySelector(
        '.navigation-item[data-page="atlas"]'
      );

    updateActiveNavigation(
      activeButton ||
      fallbackAtlasButton
    );
  }

  statisticsButton?.addEventListener(
    "click",
    showStatisticsPage
  );

  closeStatisticsButton?.addEventListener(
    "click",
    () => {
      showAtlasPage();
    }
  );

  atlasNavigationButtons.forEach(
    (button) => {
      button.addEventListener(
        "click",
        () => {
          showAtlasPage(button);
        }
      );
    }
  );

  compareNavigationButton?.addEventListener(
    "click",
    () => {
      statisticsPage.classList.add(
        "hidden"
      );
    }
  );
});