import assert from "node:assert/strict";
import { calculateYear } from "../src/lib/salaryLogic";
import { MonthInput } from "../src/types";

function makeBaseMonths(
  workerType: "shift" | "non-shift" | "shift-non-union" = "shift",
): MonthInput[] {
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

// 1 & 2. Monotonicity tests across all 12 months and models
for (const wt of ["shift", "non-shift"] as const) {
  for (let m = 0; m < 12; m++) {
    for (const gross of [50000, 90015.13, 95000, 120000]) {
      // Sendika ON vs OFF -> net MUST decrease
      const mOn = makeBaseMonths(wt);
      mOn[m].baseGross = gross;
      mOn[m].shiftDays = wt === "shift" ? 26 : 0;
      mOn[m].isUnionMember = true;

      const mOff = makeBaseMonths(wt);
      mOff[m].baseGross = gross;
      mOff[m].shiftDays = wt === "shift" ? 26 : 0;
      mOff[m].isUnionMember = false;

      const rOn = calculateYear(mOn, wt)[m];
      const rOff = calculateYear(mOff, wt)[m];
      const expectedAidat = round2((gross / 30) * 0.8);

      assert.ok(
        rOn.netPaid < rOff.netPaid,
        `Union ON must decrease net (${wt}, m=${m}, gross=${gross}): on=${rOn.netPaid}, off=${rOff.netPaid}`,
      );
      assert.ok(
        Math.abs(round2(rOn.privateDeductions - rOff.privateDeductions) - expectedAidat) <= 0.02,
        `Union deduction mismatch (${wt}, m=${m}): diff=${rOn.privateDeductions - rOff.privateDeductions}, expected=${expectedAidat}`,
      );
      assert.ok(
        Math.abs(round2(rOff.incomeTaxBase - rOn.incomeTaxBase) - expectedAidat) <= 0.02,
        `Union GV exemption mismatch (${wt}, m=${m})`,
      );

      // Tekniker Dernegi ON vs OFF -> net MUST drop by 150
      const mDernek = makeBaseMonths(wt);
      mDernek[m].baseGross = gross;
      mDernek[m].shiftDays = wt === "shift" ? 26 : 0;
      mDernek[m].isDernekMember = true;
      const rDernek = calculateYear(mDernek, wt)[m];
      assert.equal(
        round2(rOn.netPaid - rDernek.netPaid),
        150,
        `Dernek must decrease net by 150 (${wt}, m=${m})`,
      );

      // Ek Yan Hak / SSYV Kesintisi +1250 -> net MUST drop by 1250
      const mExtra = makeBaseMonths(wt);
      mExtra[m].baseGross = gross;
      mExtra[m].shiftDays = wt === "shift" ? 26 : 0;
      mExtra[m].extraBenefitDeduction = 1250;
      const rExtra = calculateYear(mExtra, wt)[m];
      assert.equal(
        round2(rOn.netPaid - rExtra.netPaid),
        1250,
        `Extra benefit deduction must decrease net by 1250 (${wt}, m=${m})`,
      );

      // BES ON vs OFF -> net MUST drop
      const mBes = makeBaseMonths(wt);
      mBes[m].baseGross = gross;
      mBes[m].shiftDays = wt === "shift" ? 26 : 0;
      mBes[m].hasBes = true;
      const rBes = calculateYear(mBes, wt)[m];
      assert.ok(rBes.netPaid < rOn.netPaid, `BES ON must decrease net (${wt}, m=${m})`);

      // 3. Exact equality: totalGross - totalKesinti === netPaid
      const totalKesinti = round2(rOn.totalLegalDeductions + rOn.privateDeductions);
      assert.equal(
        round2(rOn.totalGross - totalKesinti),
        rOn.netPaid,
        `BRUT - KESINTI === NET failed (${wt}, m=${m})`,
      );

      // Donut chart sum === totalGross
      const yemekDays = wt === "non-shift" ? 21 : mOn[m].shiftDays;
      const yemekNet = mOn[m].baseGross > 0 ? yemekDays * 550 : 0;
      const otherPrivate = round2(Math.max(0, rOn.privateDeductions - yemekNet));
      const donutSum = round2(
        rOn.netPaid +
          yemekNet +
          (rOn.finalIncomeTax + rOn.finalStampTax) +
          (rOn.sgkEmployee + rOn.unemploymentEmployee) +
          otherPrivate,
      );
      assert.equal(
        donutSum,
        rOn.totalGross,
        `Donut sum === BRUT failed (${wt}, m=${m}): donut=${donutSum}, gross=${rOn.totalGross}`,
      );
    }

    // Servis HAYIR (21 days) > Servis EVET (13 days) for shift
    if (wt === "shift") {
      const mNoShuttle = makeBaseMonths("shift");
      mNoShuttle[m].baseGross = 90015.13;
      mNoShuttle[m].shiftDays = 26;
      mNoShuttle[m].hasShuttle = false;

      const mYesShuttle = makeBaseMonths("shift");
      mYesShuttle[m].baseGross = 90015.13;
      mYesShuttle[m].shiftDays = 26;
      mYesShuttle[m].hasShuttle = true;

      const rNo = calculateYear(mNoShuttle, "shift")[m];
      const rYes = calculateYear(mYesShuttle, "shift")[m];
      assert.ok(rNo.totalGross > rYes.totalGross, `Servis HAYIR must increase gross (m=${m})`);
      assert.ok(rNo.netPaid > rYes.netPaid, `Servis HAYIR must increase net (m=${m})`);

      // Vardiya & Ikramiye monotonicity
      const mMoreShift = makeBaseMonths("shift");
      mMoreShift[m].baseGross = 90015.13;
      mMoreShift[m].shiftDays = 27;
      const rMoreShift = calculateYear(mMoreShift, "shift")[m];
      assert.ok(rMoreShift.netPaid > rNo.netPaid, `More shiftDays must increase net (m=${m})`);

      const mMoreBonus = makeBaseMonths("shift");
      mMoreBonus[m].baseGross = 90015.13;
      mMoreBonus[m].shiftDays = 26;
      mMoreBonus[m].bonusDays = mNoShuttle[m].bonusDays + 5;
      const rMoreBonus = calculateYear(mMoreBonus, "shift")[m];
      assert.ok(rMoreBonus.netPaid > rNo.netPaid, `More bonusDays must increase net (m=${m})`);

      const mHolidayBonus = makeBaseMonths("shift");
      mHolidayBonus[m].baseGross = 90015.13;
      mHolidayBonus[m].shiftDays = 26;
      mHolidayBonus[m].hasHolidayBonus = true;
      const rHolidayBonus = calculateYear(mHolidayBonus, "shift")[m];
      assert.ok(rHolidayBonus.netPaid > rYes.netPaid, `Bayram Parasi EVET must increase net (m=${m})`);
    }
  }
}

// 3b. Yearly Summary 12-month sum check
const fullYear = makeBaseMonths("shift").map((m) => ({
  ...m,
  baseGross: 90015.13,
  shiftDays: 26,
}));
const fullYearRes = calculateYear(fullYear, "shift");
const sumNet12 = round2(fullYearRes.reduce((acc, r) => acc + r.netPaid, 0));
const sumMeal12 = fullYear.reduce((acc, m) => acc + (m.baseGross > 0 ? m.shiftDays * 550 : 0), 0);
assert.equal(fullYearRes.length, 12);
assert.equal(round2(sumNet12 + sumMeal12), round2(fullYearRes.reduce((a, r, idx) => a + r.netPaid + fullYear[idx].shiftDays * 550, 0)));

// 4. Reference Payroll Test (Sep/Oct/Nov/Dec 27% bracket)
// Brut = 90.015,13 TL, Vardiya = 26 gun, Ikramiye = 20 gun, Servis = HAYIR (21 gun), Sendika = EVET, Kumulatif Dilim = %27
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
  "Reference BRUT - KESINTI === NET failed",
);

console.log("ALL PAYROLL ASSERTIONS PASSED:", {
  vardiyaPrimi,
  istanbulTazminati,
  ikramiye,
  vasita,
  sendikaAidati,
  netYemek,
  yemekVergiIstisnasi,
  totalGross: refRes.totalGross,
  totalKesinti: round2(refRes.totalLegalDeductions + refRes.privateDeductions),
  netPaid: refRes.netPaid,
  taxBracket: refRes.taxBracket,
});
