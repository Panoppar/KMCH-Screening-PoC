import { useLanguage } from '../../../i18n/LanguageContext';
import { useScreening } from '../../../context/ScreeningContext';
import { FormField } from '../../common/FormField';
import { tambonsForPostcode } from 'kmch-screening-engine/data/postcodeGeo';

const NOT_SURE = '__not_sure__';

/**
 * Postal code + sub-district picked from the list for that code (IOC v1.3.1 agreement 10).
 * No house number or street is ever asked. Area data is for planning only (G6).
 */
export function AreaFields() {
  const { language } = useLanguage();
  const { state, updateField } = useScreening();
  const d = state.data;
  const isTh = language === 'th';
  const tambons = tambonsForPostcode(d.postalCode);

  function setPostal(raw: string) {
    const postal = raw.replace(/\D/g, '').slice(0, 5);
    updateField('postalCode', postal);
    const options = tambonsForPostcode(postal);
    // One sub-district for the code -> pick it; otherwise clear an answer that no longer fits.
    if (options.length === 1) updateField('geoId', options[0].geoId);
    else if (!options.some((g) => g.geoId === d.geoId)) updateField('geoId', null);
  }

  function setTambon(value: string) {
    const picked = tambons.find((g) => g.geoId === value);
    updateField('geoId', picked ? picked.geoId : null);
    updateField('subdistrict', picked ? picked.tambon : '');
    updateField('district', picked ? picked.amphoe : '');
  }

  return (
    <>
      <FormField required
        label={isTh ? 'รหัสไปรษณีย์ที่พักอาศัย' : 'Home postal code'}
        hint={isTh ? 'ใช้วางแผนบริการสุขภาพในพื้นที่เท่านั้น ไม่ต้องกรอกบ้านเลขที่' : 'Used only for area-level service planning; no street address needed'}
      >
        <input
          type="text"
          inputMode="numeric"
          maxLength={5}
          className="number-input"
          value={d.postalCode}
          onChange={(e) => setPostal(e.target.value)}
        />
      </FormField>

      {d.postalCode.length === 5 && tambons.length > 1 && (
        <FormField
          label={isTh ? 'ตำบล/แขวง' : 'Sub-district'}
          hint={isTh ? 'ถ้าไม่แน่ใจ เลือก "ไม่แน่ใจ" ได้' : 'Choose "Not sure" if you do not know'}
        >
          <select
            className="select-input"
            value={d.geoId ?? (d.postalCode ? NOT_SURE : '')}
            onChange={(e) => setTambon(e.target.value)}
          >
            <option value={NOT_SURE}>{isTh ? 'ไม่แน่ใจ' : 'Not sure'}</option>
            {tambons.map((g) => (
              <option key={g.geoId} value={g.geoId}>
                {g.tambon} ({g.amphoe})
              </option>
            ))}
          </select>
        </FormField>
      )}

      {d.postalCode.length === 5 && tambons.length === 1 && (
        <div className="field-hint">
          {isTh ? 'ตำบล/แขวง: ' : 'Sub-district: '}
          {tambons[0].tambon} ({tambons[0].amphoe})
        </div>
      )}

      {d.postalCode.length === 5 && tambons.length === 0 && (
        <div className="field-hint">
          {isTh
            ? 'รหัสไปรษณีย์นี้อยู่นอกพื้นที่ที่ระบบมีข้อมูล ระบบจะใช้รหัสไปรษณีย์อย่างเดียว'
            : 'This postal code is outside the mapped area; only the postal code will be used'}
        </div>
      )}
    </>
  );
}
