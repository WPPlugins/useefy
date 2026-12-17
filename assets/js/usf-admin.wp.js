"use strict";

function _slicedToArray(r, e) { return _arrayWithHoles(r) || _iterableToArrayLimit(r, e) || _unsupportedIterableToArray(r, e) || _nonIterableRest(); }
function _nonIterableRest() { throw new TypeError("Invalid attempt to destructure non-iterable instance.\nIn order to be iterable, non-array objects must have a [Symbol.iterator]() method."); }
function _unsupportedIterableToArray(r, a) { if (r) { if ("string" == typeof r) return _arrayLikeToArray(r, a); var t = {}.toString.call(r).slice(8, -1); return "Object" === t && r.constructor && (t = r.constructor.name), "Map" === t || "Set" === t ? Array.from(r) : "Arguments" === t || /^(?:Ui|I)nt(?:8|16|32)(?:Clamped)?Array$/.test(t) ? _arrayLikeToArray(r, a) : void 0; } }
function _arrayLikeToArray(r, a) { (null == a || a > r.length) && (a = r.length); for (var e = 0, n = Array(a); e < a; e++) n[e] = r[e]; return n; }
function _iterableToArrayLimit(r, l) { var t = null == r ? null : "undefined" != typeof Symbol && r[Symbol.iterator] || r["@@iterator"]; if (null != t) { var e, n, i, u, a = [], f = !0, o = !1; try { if (i = (t = t.call(r)).next, 0 === l) { if (Object(t) !== t) return; f = !1; } else for (; !(f = (e = i.call(t)).done) && (a.push(e.value), a.length !== l); f = !0); } catch (r) { o = !0, n = r; } finally { try { if (!f && null != t["return"] && (u = t["return"](), Object(u) !== u)) return; } finally { if (o) throw n; } } return a; } }
function _arrayWithHoles(r) { if (Array.isArray(r)) return r; }
document.addEventListener('DOMContentLoaded', function () {
  var dependencies = {
    'statement': ['statement-url']
  };
  var rowCache = new Map();
  function getRow(fieldId) {
    if (rowCache.has(fieldId)) return rowCache.get(fieldId);
    var el = document.getElementById(fieldId);
    var row = el ? el.closest('.cmb-row') : null;
    rowCache.set(fieldId, row);
    return row;
  }
  function getCheckedValue(radioName) {
    var checked = document.querySelector("input[name=\"".concat(radioName, "\"]:checked"));
    return checked ? checked.value : null;
  }
  function setRowVisible(rowEl, visible) {
    if (!rowEl) return;
    rowEl.style.display = visible ? '' : 'none';
  }
  function toggleFields(radioName, dependentFields) {
    var value = getCheckedValue(radioName);
    var enabled = value === '1';
    dependentFields.forEach(function (fieldId) {
      setRowVisible(getRow(fieldId), enabled);
    });
  }
  Object.entries(dependencies).forEach(function (_ref) {
    var _ref2 = _slicedToArray(_ref, 2),
      radioName = _ref2[0],
      dependentFields = _ref2[1];
    var radioInputs = document.querySelectorAll("input[name=\"".concat(radioName, "\"]"));
    if (!radioInputs.length) return;
    radioInputs.forEach(function (input) {
      input.addEventListener('change', function () {
        return toggleFields(radioName, dependentFields);
      });
    });
    toggleFields(radioName, dependentFields);
  });
});