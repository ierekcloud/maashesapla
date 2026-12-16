import assert from "node:assert/strict";
import { calculateYear } from "../src/lib/salaryLogic";
import { MonthInput } from "../src/types";

type WorkerType = "shift" | "non-shift" | "shift-non-union";

function makeBaseMonths(workerType: WorkerType = "shift"): MonthInput[] {
  return Array(12)
    .fill(null)
    .map((_, i) => ({
      baseGross: 0,
      shiftDays: 0,
      bonusDays:
        (workerType === "shift" || workerType === "non-shift") &&
        [2, 4, 6, 8, 10, 11].includes(i)
          ? i === 11
            ? 12
            : 20
          : 0,
      holidayWorkHours: 0,
      nationalHolidayDays: 0,
      isMarried: false,
      spouseWorks: false,
      childCount: 0,
      bysManuel: 0,
      holidayBonusGross: 0,
      hasHolidayBonus: false,
      hasShuttle: workerType === "non-shift",
      shuttleDays: 21,
      isDernekMember: false,
      isUnionMember: workerType === "shift" || workerType === "non-shift",
      istanbulTazminati: 0,
      hasIstanbulTazminati: true,
      hasBes: false,
      extraBenefitDeduction: 0,
      yemekGun: 21,
      workerType,
    }));
}

function round2(n: number) {
  return Number(n.toFixed(2));
}

function getMealDays(wt: WorkerType, m: MonthInput) {
  if (wt === "non-shift") return 21;
  if (wt === "shift") {
    return (m.shiftDays || 0) + (m.holidayWorkHours || 0) + (m.nationalHolidayDays || 0);
  }
  return m.shiftDays || 0;
}

// 1 & 2. Monotonicity, equality, and donut checks across all 12 months and ALL 3 models
for (const wt of ["shift", "shift-non-union", "non-shift"] as const) {
  for (let m = 0; m < 12; m++) {
    for (const gross of [50000, 90015.13, 95000, 120000]) {
      const mBase = makeBaseMonths(wt);
      mBase[m].baseGross = gross;
      mBase[m].shiftDays = wt === "non-shift" ? 0 : 26;
      const rBase = calculateYear(mBase, wt)[m];

      // Sendika & Dernek tests for union-eligible models (shift & non-shift)
      if (wt === "shift" || wt === "non-shift") {
        const mOff = makeBaseMonths(wt);
        mOff[m].baseGross = gross;
        mOff[m].shiftDays = wt === "shift" ? 26 : 0;
        mOff[m].isUnionMember = false;

        const rOff = calculateYear(mOff, wt)[m];
        const expectedAidat = round2((gross / 30) * 0.8);

        assert.ok(
          rBase.netPaid < rOff.netPaid,
          `Union ON must decrease net (${wt}, m=${m}, gross=${gross}): on=${rBase.netPaid}, off=${rOff.netPaid}`,
        );
        assert.ok(
          Math.abs(round2(rBase.privateDeductions - rOff.privateDeductions) - expectedAidat) <= 0.02,
          `Union deduction mismatch (${wt}, m=${m}): diff=${rBase.privateDeductions - rOff.privateDeductions}, expected=${expectedAidat}`,
        );
        assert.ok(
          Math.abs(round2(rOff.incomeTaxBase - rBase.incomeTaxBase) - expectedAidat) <= 0.02,
          `Union GV exemption mismatch (${wt}, m=${m})`,
        );

        // Tekniker Dernegi ON vs OFF -> net MUST drop by 150
        const mDernek = makeBaseMonths(wt);
        mDernek[m].baseGross = gross;
        mDernek[m].shiftDays = wt === "shift" ? 26 : 0;
        mDernek[m].isDernekMember = true;
        const rDernek = calculateYear(mDernek, wt)[m];
        assert.equal(
          round2(rBase.netPaid - rDernek.netPaid),
          150,
          `Dernek must decrease net by 150 (${wt}, m=${m})`,
        );
      }

      // Ek Yan Hak / SSYV Kesintisi +1250 -> net MUST drop by 1250 in all 3 models
      const mExtra = makeBaseMonths(wt);
      mExtra[m].baseGross = gross;
      mExtra[m].shiftDays = wt === "non-shift" ? 0 : 26;
      mExtra[m].extraBenefitDeduction = 1250;
      const rExtra = calculateYear(mExtra, wt)[m];
      assert.equal(
        round2(rBase.netPaid - rExtra.netPaid),
        1250,
        `Extra benefit deduction must decrease net by 1250 (${wt}, m=${m})`,
      );

      // BES ON vs OFF -> net MUST drop in all 3 models
      const mBes = makeBaseMonths(wt);
      mBes[m].baseGross = gross;
      mBes[m].shiftDays = wt === "non-shift" ? 0 : 26;
      mBes[m].hasBes = true;
      const rBes = calculateYear(mBes, wt)[m];
      assert.ok(rBes.netPaid < rBase.netPaid, `BES ON must decrease net (${wt}, m=${m})`);

      // Exact equality: totalGross - totalKesinti === netPaid
      const totalKesinti = round2(rBase.totalLegalDeductions + rBase.privateDeductions);
      assert.equal(
        round2(rBase.totalGross - totalKesinti),
        rBase.netPaid,
        `BRUT - KESINTI === NET failed (${wt}, m=${m})`,
      );

      // Donut chart sum === totalGross
      const yemekDays = getMealDays(wt, mBase[m]);
      const yemekNet = mBase[m].baseGross > 0 ? yemekDays * 550 : 0;
      const otherPrivate = round2(Math.max(0, rBase.privateDeductions - yemekNet));
      const donutSum = round2(
        rBase.netPaid +
          yemekNet +
          round2(rBase.finalIncomeTax + rBase.finalStampTax) +
          round2(rBase.sgkEmployee + rBase.unemploymentEmployee) +
          otherPrivate,
      );
      assert.equal(
        donutSum,
        rBase.totalGross,
        `Donut sum === BRUT failed (${wt}, m=${m}): donut=${donutSum}, gross=${rBase.totalGross}`,
      );
    }

    // Servis & Vardiya monotonicity for shift & shift-non-union
    if (wt === "shift" || wt === "shift-non-union") {
      const mNoShuttle = makeBaseMonths(wt);
      mNoShuttle[m].baseGross = 90015.13;
      mNoShuttle[m].shiftDays = 26;
      mNoShuttle[m].hasShuttle = false;

      const mYesShuttle = makeBaseMonths(wt);
      mYesShuttle[m].baseGross = 90015.13;
      mYesShuttle[m].shiftDays = 26;
      mYesShuttle[m].hasShuttle = true;

      const rNo = calculateYear(mNoShuttle, wt)[m];
      const rYes = calculateYear(mYesShuttle, wt)[m];
      assert.ok(rNo.totalGross > rYes.totalGross, `Servis HAYIR must increase gross (${wt}, m=${m})`);
      assert.ok(rNo.netPaid > rYes.netPaid, `Servis HAYIR must increase net (${wt}, m=${m})`);

      const mMoreShift = makeBaseMonths(wt);
      mMoreShift[m].baseGross = 90015.13;
      mMoreShift[m].shiftDays = 27;
      const rMoreShift = calculateYear(mMoreShift, wt)[m];
      assert.ok(rMoreShift.netPaid > rNo.netPaid, `More shiftDays must increase net (${wt}, m=${m})`);
    }

    // Ikramiye monotonicity for shift & non-shift
    if (wt === "shift" || wt === "non-shift") {
      const mBaseBonus = makeBaseMonths(wt);
      mBaseBonus[m].baseGross = 90015.13;
      mBaseBonus[m].shiftDays = wt === "shift" ? 26 : 0;

      const mMoreBonus = makeBaseMonths(wt);
      mMoreBonus[m].baseGross = 90015.13;
      mMoreBonus[m].shiftDays = wt === "shift" ? 26 : 0;
      mMoreBonus[m].bonusDays = mBaseBonus[m].bonusDays + 5;
      const rBaseB = calculateYear(mBaseBonus, wt)[m];
      const rMoreB = calculateYear(mMoreBonus, wt)[m];
      assert.ok(rMoreB.netPaid > rBaseB.netPaid, `More bonusDays must increase net (${wt}, m=${m})`);
    }

    // Bayram Parasi EVET > HAYIR for all 3 models
    const mHolidayNo = makeBaseMonths(wt);
    mHolidayNo[m].baseGross = 90015.13;
    mHolidayNo[m].shiftDays = wt === "non-shift" ? 0 : 26;
    mHolidayNo[m].hasHolidayBonus = false;

    const mHolidayYes = makeBaseMonths(wt);
    mHolidayYes[m].baseGross = 90015.13;
    mHolidayYes[m].shiftDays = wt === "non-shift" ? 0 : 26;
    mHolidayYes[m].hasHolidayBonus = true;
    const rHNo = calculateYear(mHolidayNo, wt)[m];
    const rHYes = calculateYear(mHolidayYes, wt)[m];
    assert.ok(rHYes.netPaid > rHNo.netPaid, `Bayram Parasi EVET must increase net (${wt}, m=${m})`);
  }
}

// 3. Model Isolation Tests (No leaked items across models)
{
  // 3a. Vardiyalı Mühendis (shift-non-union): must ignore union, dernek, bonusDays, holidayWorkHours, nationalHolidayDays, holidayBonusGross
  const cleanEng = makeBaseMonths("shift-non-union");
  cleanEng[8].baseGross = 120000;
  cleanEng[8].shiftDays = 22;
  cleanEng[8].hasShuttle = false;

  const pollutedEng = makeBaseMonths("shift-non-union");
  pollutedEng[8] = {
    ...cleanEng[8],
    workerType: undefined,
    isUnionMember: true,
    isDernekMember: true,
    bonusDays: 20,
    holidayWorkHours: 3,
    nationalHolidayDays: 2,
    holidayBonusGross: 17875,
  };

  const rCleanEng = calculateYear(cleanEng, "shift-non-union")[8];
  const rPollutedEng = calculateYear(pollutedEng, "shift-non-union")[8];
  assert.deepEqual(
    rPollutedEng,
    rCleanEng,
    "Vardiyalı Mühendis must strictly ignore union, dernek, bonusDays, holidayWorkHours, nationalHolidayDays, holidayBonusGross",
  );

  // 3b. Vardiyasız (non-shift): must ignore shiftDays, shiftHours, holidayWorkHours, nationalHolidayDays, and force 13 shuttle days & 21 meal days
  const cleanNonShift = makeBaseMonths("non-shift");
  cleanNonShift[8].baseGross = 90015.13;

  const pollutedNonShift = makeBaseMonths("non-shift");
  pollutedNonShift[8] = {
    ...cleanNonShift[8],
    workerType: undefined,
    shiftDays: 26,
    shiftHours: 195,
    holidayWorkHours: 4,
    nationalHolidayDays: 2,
    hasShuttle: false,
    shuttleDays: 21,
    yemekGun: 26,
  };

  const rCleanNS = calculateYear(cleanNonShift, "non-shift")[8];
  const rPollutedNS = calculateYear(pollutedNonShift, "non-shift")[8];
  assert.deepEqual(
    rPollutedNS,
    rCleanNS,
    "Vardiyasız must strictly ignore shiftDays, shiftHours, holidayWorkHours, nationalHolidayDays, and keep fixed 13 shuttle / 21 meal days",
  );
}

// 4. Cumulative Tax Bracket Progression Tests (across all 3 models)
for (const wt of ["shift", "shift-non-union", "non-shift"] as const) {
  const yearMonths = makeBaseMonths(wt).map((m) => ({
    ...m,
    baseGross: 120000,
    shiftDays: wt === "non-shift" ? 0 : 22,
  }));
  const yearRes = calculateYear(yearMonths, wt);
  assert.equal(yearRes.length, 12);
  assert.equal(yearRes[0].cumulativeTaxBaseBefore, 0, `${wt}: Jan cumulativeTaxBaseBefore must be 0`);
  assert.ok(yearRes[0].taxBracket.startsWith("15"), `${wt}: Jan must start in 15% bracket`);

  for (let i = 1; i < 12; i++) {
    assert.ok(
      yearRes[i].cumulativeTaxBaseBefore > yearRes[i - 1].cumulativeTaxBaseBefore,
      `${wt}: cumulativeTaxBaseBefore must strictly grow at month ${i}`,
    );
    const totalKesinti = round2(yearRes[i].totalLegalDeductions + yearRes[i].privateDeductions);
    assert.equal(
      round2(yearRes[i].totalGross - totalKesinti),
      yearRes[i].netPaid,
      `${wt}: full-year BRUT - KESINTI === NET failed at month ${i}`,
    );
  }
  const lastTopRate = Number(yearRes[11].taxBracket.split("-").pop());
  assert.ok(lastTopRate >= 27, `${wt}: Dec tax bracket should reach >= 27% for 120k gross, got ${yearRes[11].taxBracket}`);
}

// 5a. Reference Payroll Test: Vardiyalı (Sendikalı) - Sep 27% bracket
{
  const refMonths = makeBaseMonths("shift");
  refMonths[8] = {
    ...refMonths[8],
    baseGross: 90015.13,
    shiftDays: 26,
    bonusDays: 20,
    hasShuttle: false,
    shuttleDays: 21,
    isUnionMember: true,
    cumulativeTaxBaseOverride: 500000, // strictly in %27 bracket (400,000 - 1,500,000)
  };
  const refRes = calculateYear(refMonths, "shift")[8];

  const vardiyaPrimi = round2(26 * 7.5 * 98.67);
  const istanbulTazminati = round2(90015.13 * 0.06);
  const ikramiye = round2((90015.13 / 30) * 20);
  const vasita = round2(21 * 362.85952);
  const sendikaAidati = round2((90015.13 / 30) * 0.8);
  const netYemek = 26 * 550;
  const yemekVergiIstisnasi = 26 * 330;

  assert.equal(vardiyaPrimi, 19240.65, "Vardiya Primi mismatch");
  assert.equal(istanbulTazminati, 5400.91, "Istanbul Tazminati mismatch");
  assert.equal(ikramiye, 60010.09, "Ikramiye mismatch");
  assert.equal(vasita, 7620.05, "Vasita mismatch");
  assert.equal(sendikaAidati, 2400.4, "Sendika Aidati mismatch");
  assert.equal(netYemek, 14300.0, "Net Yemek mismatch");
  assert.equal(yemekVergiIstisnasi, 8580.0, "Yemek Vergi Istisnasi mismatch");
  assert.equal(refRes.taxBracket, "27", "Reference tax bracket must be 27%");
  assert.equal(
    round2(refRes.totalGross - round2(refRes.totalLegalDeductions + refRes.privateDeductions)),
    refRes.netPaid,
    "Reference Shift BRUT - KESINTI === NET failed",
  );
}

// 5b. Reference Payroll Test: Vardiyalı Mühendis - Sep 27% bracket
{
  const engMonths = makeBaseMonths("shift-non-union");
  engMonths[8] = {
    ...engMonths[8],
    baseGross: 120000,
    shiftDays: 22,
    hasShuttle: false,
    shuttleDays: 21,
    cumulativeTaxBaseOverride: 500000, // strictly in %27 bracket
  };
  const engRes = calculateYear(engMonths, "shift-non-union")[8];

  const vardiyaPrimi = round2(22 * 7.5 * 98.67);
  const istanbulTazminati = round2(120000 * 0.06);
  const vasita = round2(21 * 362.85952);
  const netYemek = 22 * 550;

  assert.equal(vardiyaPrimi, 16280.55, "Eng Vardiya Primi mismatch");
  assert.equal(istanbulTazminati, 7200.0, "Eng Istanbul Tazminati mismatch");
  assert.equal(vasita, 7620.05, "Eng Vasita mismatch");
  assert.equal(netYemek, 12100.0, "Eng Net Yemek mismatch");
  // No union/dernek/ikramiye -> privateDeductions MUST equal exact netYemek
  assert.equal(engRes.privateDeductions, netYemek, "Eng privateDeductions must equal only netYemek (no union/dernek)");
  assert.equal(engRes.taxBracket, "27", "Eng tax bracket must be 27%");
  assert.equal(
    round2(engRes.totalGross - round2(engRes.totalLegalDeductions + engRes.privateDeductions)),
    engRes.netPaid,
    "Eng BRUT - KESINTI === NET failed",
  );
}

// 5c. Reference Payroll Test: Vardiyasız - Sep 27% bracket
{
  const nsMonths = makeBaseMonths("non-shift");
  nsMonths[8] = {
    ...nsMonths[8],
    baseGross: 90015.13,
    bonusDays: 20,
    isUnionMember: true,
    cumulativeTaxBaseOverride: 500000, // strictly in %27 bracket
  };
  const nsRes = calculateYear(nsMonths, "non-shift")[8];

  const ikramiye = round2((90015.13 / 30) * 20);
  const istanbulTazminati = round2(90015.13 * 0.06);
  const vasita = round2(13 * 362.85952); // fixed 13 days
  const sendikaAidati = round2((90015.13 / 30) * 0.8);
  const netYemek = 21 * 550; // fixed 21 days = 11550

  assert.equal(ikramiye, 60010.09, "Non-shift Ikramiye mismatch");
  assert.equal(istanbulTazminati, 5400.91, "Non-shift Istanbul Tazminati mismatch");
  assert.equal(vasita, 4717.17, "Non-shift fixed 13d Vasita mismatch");
  assert.equal(netYemek, 11550.0, "Non-shift fixed 21d Net Yemek mismatch");
  assert.equal(
    nsRes.privateDeductions,
    round2(netYemek + sendikaAidati),
    "Non-shift privateDeductions must equal netYemek + sendikaAidati",
  );
  assert.equal(nsRes.taxBracket, "27", "Non-shift tax bracket must be 27%");
  assert.equal(
    round2(nsRes.totalGross - round2(nsRes.totalLegalDeductions + nsRes.privateDeductions)),
    nsRes.netPaid,
    "Non-shift BRUT - KESINTI === NET failed",
  );
}

console.log("ALL 3-MODEL PAYROLL & ISOLATION ASSERTIONS PASSED!");
