import { MonthInput, SalaryResult } from '../types';

// 2026 Resmi Bordro Parametreleri (GVK Madde 103 & SGK 2026)
const SGK_CEILING = 297270.00; // 2026 Resmi SGK Tavanı (33.030,00 * 9)
const MIN_WAGE_GROSS_2026 = 33030.00; // 2026 Brüt Asgari Ücret
const MIN_WAGE_SGK_2026 = MIN_WAGE_GROSS_2026 * 0.15; // 4.954,50
const MIN_WAGE_TAX_BASE_2026 = MIN_WAGE_GROSS_2026 - MIN_WAGE_SGK_2026; // 28.075,50

// 2026 Ücret Gelir Vergisi Dilimleri (GVK Madde 103 - Ücretliler Tarifesi)
const TAX_BRACKETS = [
  { limit: 190000, rate: 0.15 },
  { limit: 400000, rate: 0.20 },
  { limit: 1500000, rate: 0.27 },
  { limit: 5300000, rate: 0.35 },
  { limit: Infinity, rate: 0.40 }
];

// Türk Telekom TİS bordrosunda ayrı aylık nakit aile/çocuk yardımı kalemi bulunmaz (Bordroda 0 TL)
// Ancak kullanıcı isterse opsiyonel aile/çocuk yardımı tutarı girebilir.
const FAMILY_ALLOWANCE_VAL = 0;
const CHILD_ALLOWANCE_VAL = 0;

export function calculateIncomeTax(taxableIncome: number, cumulative: number) {
  let remainingBase = taxableIncome;
  let currentCumulative = cumulative;
  let totalTax = 0;
  let appliedRates: number[] = [];

  for (const bracket of TAX_BRACKETS) {
    if (currentCumulative < bracket.limit && remainingBase > 0) {
      const spaceInBracket = bracket.limit - currentCumulative;
      const amountInThisBracket = Math.min(remainingBase, spaceInBracket);

      totalTax += amountInThisBracket * bracket.rate;
      remainingBase -= amountInThisBracket;
      currentCumulative += amountInThisBracket;

      const ratePercent = Math.round(bracket.rate * 100);
      if (!appliedRates.includes(ratePercent)) {
        appliedRates.push(ratePercent);
      }
    }
  }

  const bracketStr = appliedRates.length > 0 ? appliedRates.join('-') : '15';
  return { tax: totalTax, bracketRate: bracketStr, currentTaxable: taxableIncome };
}

export function calculateYear(months: MonthInput[], selectedWorkerType?: 'shift' | 'non-shift' | 'shift-non-union' | null): SalaryResult[] {
  let cumulativeTaxBase = 0;
  let cumulativeMinWageTaxBase = 0;
  const results: SalaryResult[] = [];

  // Kümülatif vergi matrahı simülasyonu için boş ayları doldur
  const effectiveMonths: MonthInput[] = months.map((m) => {
    const workerTypeResolved = selectedWorkerType || m.workerType || 'shift';
    const actualShiftMealDays = workerTypeResolved === 'shift'
      ? ((m.shiftDays || 0) + (m.holidayWorkHours || 0) + (m.nationalHolidayDays || 0))
      : (m.shiftDays || 0);
    const resolvedYemekGun = workerTypeResolved === 'non-shift' ? 21 : actualShiftMealDays;
    return {
      ...m,
      workerType: workerTypeResolved,
      yemekGun: resolvedYemekGun
    };
  });

  const bonusMonthIndices = [2, 4, 6, 8, 10, 11];
  const firstIdx = effectiveMonths.findIndex(m => m.baseGross > 0);
  if (firstIdx > -1) {
    for (let i = 0; i < firstIdx; i++) {
      const wt = effectiveMonths[firstIdx].workerType;
      const isTisUnion = wt === 'shift' || wt === 'non-shift';
      const stdBonus = isTisUnion && bonusMonthIndices.includes(i)
        ? (i === 11 ? 12 : 20)
        : 0;
      const stdShiftDays = wt === 'non-shift' ? 0 : 22;
      const refMealDays = wt === 'non-shift' ? 21 : stdShiftDays;
      // 2026 TİS: Mart (Ramazan Bayramı + Giyecek Yardımı) ve Mayıs (Kurban Bayramı) standart ödemeleri
      const stdHolidayBonusGross = isTisUnion
        ? (i === 2 ? 17875 + 13800 : i === 4 ? 17875 : 0)
        : 0;
      effectiveMonths[i] = {
        ...effectiveMonths[firstIdx],
        shiftDays: stdShiftDays,
        shiftHours: undefined,
        holidayWorkHours: 0,
        nationalHolidayDays: 0,
        bonusDays: stdBonus,
        hasHolidayBonus: false,
        holidayBonusGross: stdHolidayBonusGross,
        hasShuttle: wt === 'non-shift',
        shuttleDays: 21,
        isUnionMember: isTisUnion,
        isDernekMember: false,
        hasBes: false,
        bysManuel: 0,
        extraBenefitDeduction: 0,
        hasIstanbulTazminati: true,
        cumulativeTaxBaseOverride: undefined,
        yemekGun: refMealDays
      };
    }
  }
  let lastVal: MonthInput = effectiveMonths[0] || months[0];
  for (let i = 0; i < 12; i++) {
    if (effectiveMonths[i].baseGross > 0) {
      lastVal = effectiveMonths[i];
    } else {
      const wt = lastVal.workerType;
      const isTisUnion = wt === 'shift' || wt === 'non-shift';
      const stdBonus = isTisUnion && bonusMonthIndices.includes(i)
        ? (i === 11 ? 12 : 20)
        : 0;
      const stdShiftDays = wt === 'non-shift' ? 0 : 22;
      const refMealDays = wt === 'non-shift' ? 21 : stdShiftDays;
      const stdHolidayBonusGross = isTisUnion
        ? (i === 2 ? 17875 + 13800 : i === 4 ? 17875 : 0)
        : 0;
      effectiveMonths[i] = {
        ...lastVal,
        shiftDays: stdShiftDays,
        shiftHours: undefined,
        holidayWorkHours: 0,
        nationalHolidayDays: 0,
        bonusDays: stdBonus,
        hasHolidayBonus: false,
        holidayBonusGross: stdHolidayBonusGross,
        hasShuttle: wt === 'non-shift',
        shuttleDays: 21,
        isUnionMember: isTisUnion,
        isDernekMember: false,
        hasBes: false,
        bysManuel: 0,
        extraBenefitDeduction: 0,
        hasIstanbulTazminati: true,
        cumulativeTaxBaseOverride: undefined,
        yemekGun: refMealDays
      };
    }
  }

  const getMonthlyDetails = (m: MonthInput, currentCumulativeTax: number, monthIndex: number = 0) => {
    if (!m || m.baseGross === 0) {
      return {
        totalGross: 0, sgkBase: 0, sgkEmployee: 0, unemployment: 0, totalSgk: 0,
        gvBaseInput: 0, dvBaseInput: 0, taxObj: { tax: 0, bracketRate: '15' },
        nonCashNT: 0, childAllowanceGross: 0, familyAllowanceGross: 0
      };
    }
    const effectiveBaseGross = m.baseGross;
    const wt = m.workerType || 'shift';
    const isShiftUnion = wt === 'shift';
    const isNonShift = wt === 'non-shift';
    const isEngineer = wt === 'shift-non-union';

    const DAILY_GROSS = effectiveBaseGross / 30;
    const holidayGross = isShiftUnion ? ((m.holidayWorkHours || 0) * (DAILY_GROSS * 2.0)) : 0;

    // Milli / Resmi Tatil Günlük Ücreti
    let nationalHolidayDailyRate = 598.40;
    if (monthIndex === 0 || monthIndex === 1) {
      nationalHolidayDailyRate = 482.53;
    } else if (monthIndex >= 8 && monthIndex <= 11) {
      nationalHolidayDailyRate = 482.53 * (91.36 / 73.67) * 1.08;
    } else {
      nationalHolidayDailyRate = 482.53 * (91.36 / 73.67);
    }
    const nationalHolidayGross = isShiftUnion ? ((m.nationalHolidayDays || 0) * nationalHolidayDailyRate) : 0;
    const ikramiyeGross = isEngineer ? 0 : ((m.bonusDays || 0) * (DAILY_GROSS * 1.0));

    // Vardiya Ücreti (Vardiyasız modelde 0)
    let hourlyVardiyaRate = 91.36;
    if (monthIndex === 0 || monthIndex === 1) {
      hourlyVardiyaRate = 73.67;
    } else if (monthIndex >= 8 && monthIndex <= 11) {
      hourlyVardiyaRate = 98.67;
    }
    const dailyVardiyaRate = hourlyVardiyaRate * 7.5;
    const vardiyaGross = isNonShift
      ? 0
      : (m.shiftHours ? (m.shiftHours * hourlyVardiyaRate) : ((m.shiftDays || 0) * dailyVardiyaRate));

    // Servis/Taşıt Ücreti (21 gün = ₺7.620,05)
    const dailyShuttleRate = (monthIndex === 0 || monthIndex === 1) ? 237.75 : 362.85952;
    const effShuttleDays = isNonShift
      ? 13
      : (m.hasShuttle ? 13 : (m.shuttleDays !== undefined && m.shuttleDays > 0 ? m.shuttleDays : 21));
    const shuttleGross = effShuttleDays * dailyShuttleRate;

    // İstanbul Tazminatı (%6) — varsayılan olarak aktif, kullanıcı kapatabilir
    const istanbulGross = m.hasIstanbulTazminati !== false ? (effectiveBaseGross * 0.06) : 0;
    const additionalHolidayBonus = m.hasHolidayBonus ? 17875 : (isEngineer ? 0 : (m.holidayBonusGross || 0));

    // Yemek Ücreti Gün Sayısı (Net Yemek = Vardiya Günü × ₺550)
    const actualShiftMealDays = isShiftUnion
      ? ((m.shiftDays || 0) + (m.holidayWorkHours || 0) + (m.nationalHolidayDays || 0))
      : (m.shiftDays || 0);
    const yemekGunEff = isNonShift ? 21 : actualShiftMealDays;

    // Net Yemek (Yemek kartı tutarı netten brüte çevrilerek brüte eklenir ve özel kesintilerden düşülür)
    const targetYemekNt = yemekGunEff * 550;

    let familyAllowanceGross = 0;
    if (m.isMarried && !m.spouseWorks) {
      familyAllowanceGross = m.familyAllowanceGrossOverride ?? FAMILY_ALLOWANCE_VAL;
    }
    const childAllowanceGross = (m.childCount || 0) * (m.childAllowanceGrossOverride ?? CHILD_ALLOWANCE_VAL);

    // 2026 Resmi SGK & Vergi Yemek İstisnaları
    // 17 Nisan 2026 öncesi (Ocak-Mart) SGK yemek istisnası 158 TL, Nisan sonrası 300 TL (7577 s. Kanun)
    const sgkMealExemptPerDay = monthIndex <= 2 ? 158.00 : 300.00;
    const gvMealExemptPerDay = 330.00;
    const dvMealExemptPerDay = 330.00;

    const calcDailyMealGross = (mgv: number, sgkRate: number) => {
      const denom = 1 - sgkRate - (1 - sgkRate) * mgv - 0.00759;
      const constTerm =
        sgkRate * sgkMealExemptPerDay +
        (gvMealExemptPerDay - sgkRate * sgkMealExemptPerDay) * mgv +
        dvMealExemptPerDay * 0.00759;
      return (550 - constTerm) / denom;
    };

    let marginalGV = 0.27;
    let marginalSGK = 0.15;
    let nbYemek = targetYemekNt > 0 ? (yemekGunEff * calcDailyMealGross(marginalGV, marginalSGK)) : 0;

    let totalGross = 0, sgkBase = 0, sgkEmployee = 0, unemployment = 0, totalSgk = 0, gvBaseInput = 0, dvBaseInput = 0, taxObj = { tax: 0, bracketRate: '27' };

    for (let i = 0; i < 6; i++) {
      totalGross = effectiveBaseGross + holidayGross + nationalHolidayGross + ikramiyeGross + vardiyaGross + shuttleGross + istanbulGross + additionalHolidayBonus
        + nbYemek + familyAllowanceGross + childAllowanceGross;

      const exemptFamilySGK = familyAllowanceGross > 0 ? Math.min(familyAllowanceGross, MIN_WAGE_GROSS_2026 * 0.10) : 0;
      const exemptChildSGK = childAllowanceGross > 0 ? Math.min(childAllowanceGross, MIN_WAGE_GROSS_2026 * 0.02 * Math.min(m.childCount || 0, 2)) : 0;

      const exemptMealSGK = yemekGunEff * sgkMealExemptPerDay;
      const sgkBaseInput = totalGross - exemptMealSGK - exemptFamilySGK - exemptChildSGK;
      sgkBase = Math.min(Math.max(sgkBaseInput, 0), SGK_CEILING);
      sgkEmployee = Number((sgkBase * 0.14).toFixed(2));
      unemployment = Number((sgkBase * 0.01).toFixed(2));
      totalSgk = Number((sgkEmployee + unemployment).toFixed(2));

      gvBaseInput = totalGross - totalSgk;
      // Sendika Aidatı Gelir Vergisi İstisnası: aidat tutarı GV matrahından düşülür (Mühendis modelinde uygulanmaz)
      if (!isEngineer && m.isUnionMember) gvBaseInput -= (effectiveBaseGross / 30) * 0.80;
      // Yemek Kartı Gelir Vergisi İstisnası: Vardiya Günü × ₺330
      gvBaseInput -= (gvMealExemptPerDay * yemekGunEff);
      if (gvBaseInput < 0) gvBaseInput = 0;

      taxObj = calculateIncomeTax(gvBaseInput, currentCumulativeTax);

      const applicableRateStr = taxObj.bracketRate.split('-').pop() || "27";
      marginalGV = parseInt(applicableRateStr) / 100;
      marginalSGK = sgkBaseInput >= SGK_CEILING ? 0 : 0.15;

      nbYemek = targetYemekNt > 0 ? (yemekGunEff * calcDailyMealGross(marginalGV, marginalSGK)) : 0;
    }

    // Damga Vergisi Matrahı: Vardiya Günü × ₺330 istisnası düşülür
    dvBaseInput = Math.max(0, totalGross - (dvMealExemptPerDay * yemekGunEff));

    return {
      totalGross, sgkBase, sgkEmployee, unemployment, totalSgk, gvBaseInput, dvBaseInput, taxObj,
      nonCashNT: targetYemekNt,
      childAllowanceGross, familyAllowanceGross
    };
  };

  for (let i = 0; i < 12; i++) {
    const rawData = months[i];
    const resolvedWt = selectedWorkerType || rawData?.workerType || 'shift';
    const data = rawData ? { ...rawData, workerType: resolvedWt } : rawData;

    // Kullanıcı o ay için önceki ay kümülatif matrahı girdiyse onu esas al
    if (data && data.baseGross > 0 && data.cumulativeTaxBaseOverride !== undefined && data.cumulativeTaxBaseOverride > 0) {
      cumulativeTaxBase = data.cumulativeTaxBaseOverride;
    }

    const effDet = getMonthlyDetails(effectiveMonths[i], cumulativeTaxBase, i);
    const effGvBaseInput = effDet.gvBaseInput;

    // 2026 Asgari Ücret Vergi İstisnası
    const minWageTaxObj = calculateIncomeTax(MIN_WAGE_TAX_BASE_2026, cumulativeMinWageTaxBase);
    const minWageExemptionGV = minWageTaxObj.tax;
    const minWageExemptionDV = MIN_WAGE_GROSS_2026 * 0.00759;

    cumulativeMinWageTaxBase += MIN_WAGE_TAX_BASE_2026;

    if (!data || data.baseGross === 0) {
      results.push({
        monthIndex: i, totalGross: 0, sgkEmployee: 0, unemploymentEmployee: 0,
        incomeTaxBase: 0, cumulativeTaxBaseBefore: cumulativeTaxBase,
        incomeTaxBeforeExemption: 0, incomeTaxExemption: minWageExemptionGV, finalIncomeTax: 0,
        stampTaxBeforeExemption: 0, stampTaxExemption: minWageExemptionDV, finalStampTax: 0,
        totalLegalDeductions: 0, legalNet: 0, privateDeductions: 0,
        familyAllowance: 0, childAllowance: 0, netPaid: 0, taxBracket: "15"
      });
      cumulativeTaxBase += effGvBaseInput;
      continue;
    }

    const currDet = getMonthlyDetails(data, cumulativeTaxBase, i);

    // Vergiler & Kuruş Yuvarlama (BRÜT - TOP. KESİNTİ === NET MAAŞ garantisi)
    const totalGross = Number(currDet.totalGross.toFixed(2));
    const stampBefore = Number((currDet.dvBaseInput * 0.00759).toFixed(2));
    const finalIncomeTax = Number(Math.max(0, currDet.taxObj.tax - minWageExemptionGV).toFixed(2));
    const finalStampTax = Number(Math.max(0, (currDet.dvBaseInput * 0.00759) - minWageExemptionDV).toFixed(2));

    const totalLegalDeductions = Number((currDet.sgkEmployee + currDet.unemployment + finalIncomeTax + finalStampTax).toFixed(2));
    const legalNet = Number((totalGross - totalLegalDeductions).toFixed(2));

    // Özel kesintiler (Net yemek kartı mahsubu + sendika + BYS + dernek + BES + Ek Yan Hak / SSYV Kesintisi)
    const isEngineer = data.workerType === 'shift-non-union';
    const bysKesintisi = Number((data.bysManuel || 0).toFixed(2));
    const dernekKesintisi = (!isEngineer && data.isDernekMember) ? 150 : 0;
    const effectiveBaseGrossMain = data.baseGross;
    const unionDuesDeduction = Number(((!isEngineer && data.isUnionMember) ? (effectiveBaseGrossMain / 30) * 0.80 : 0).toFixed(2));
    const besKesintisi = (data.hasBes ? Number((currDet.sgkBase * 0.03).toFixed(2)) : 0);
    const extraBenefitDeduction = Number((data.extraBenefitDeduction || 0).toFixed(2));

    const nonCashBenefitDeduction = Number((currDet.nonCashNT + bysKesintisi + dernekKesintisi + unionDuesDeduction + besKesintisi + extraBenefitDeduction).toFixed(2));
    const totalAllDeductions = Number((totalLegalDeductions + nonCashBenefitDeduction).toFixed(2));

    const net = Math.max(0, Number((totalGross - totalAllDeductions).toFixed(2)));

    results.push({
      monthIndex: i,
      totalGross,
      sgkEmployee: currDet.sgkEmployee,
      unemploymentEmployee: currDet.unemployment,
      incomeTaxBase: Number(currDet.gvBaseInput.toFixed(2)),
      cumulativeTaxBaseBefore: Number(cumulativeTaxBase.toFixed(2)),
      incomeTaxBeforeExemption: Number(currDet.taxObj.tax.toFixed(2)),
      incomeTaxExemption: Number(minWageExemptionGV.toFixed(2)),
      finalIncomeTax,
      stampTaxBeforeExemption: stampBefore,
      stampTaxExemption: Number(minWageExemptionDV.toFixed(2)),
      finalStampTax,
      totalLegalDeductions,
      legalNet,
      privateDeductions: nonCashBenefitDeduction,
      familyAllowance: Number(currDet.familyAllowanceGross.toFixed(2)),
      childAllowance: Number(currDet.childAllowanceGross.toFixed(2)),
      netPaid: net,
      taxBracket: currDet.taxObj.bracketRate,
    });

    cumulativeTaxBase += currDet.gvBaseInput;
  }

  return results;
}
