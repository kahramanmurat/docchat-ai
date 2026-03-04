# 5G NR Troubleshooting & Optimization Knowledge Base
# For use with DocChat AI RAG System
# Version 1.0 — March 2026

---

## 1. HIGH CALL DROP RATE (RRC/RAB Drop Rate)

### 1.1 KPI Definition
- Call Drop Rate = (Number of Abnormal RRC Releases / Total RRC Connections) × 100
- Target: < 1% for voice, < 2% for data
- Measured per cell (NRCellCU, NRCellDU) per hour

### 1.2 Root Causes and Diagnostic Steps

#### Category A: RF Coverage Issues
**Symptoms:**
- Drop rate higher at cell edge (RSRP < -110 dBm)
- High drop rate during specific hours (drive time)
- UE measurement reports show low RSRP/RSRQ before drop

**Parameter Changes & Fixes:**
1. Increase pilot power (SSB Power):
   - Parameter: ssbSubcarrierSpacing, ss-PBCH-BlockPower
   - Recommended change: Increase ss-PBCH-BlockPower by 2-3 dB
   - Risk: May increase interference to neighboring cells
   
2. Adjust antenna tilt:
   - Mechanical downtilt: Reduce by 1-2 degrees to extend coverage
   - Electrical tilt (RET): Adjust remotely via parameter cellIndividualOffset
   - Validation: Check RSRP improvement at drop locations after change

3. Add neighboring cell relations:
   - Missing neighbor is a top cause of drops during handover
   - Check: NRT (Neighbor Relation Table) completeness
   - Parameter: Add missing NR-NR or NR-LTE neighbor relations
   - Use ANR (Automatic Neighbor Relations) if available

4. Enable uplink power control optimization:
   - Parameter: p0-NR-PUSCH, alpha (path loss compensation factor)
   - Recommended: Set alpha = 0.8 for urban, 1.0 for rural
   - This helps UEs at cell edge transmit with adequate power

#### Category B: Handover Failures
**Symptoms:**
- Drops concentrated at cell borders
- High handover failure rate correlated with drop rate
- RLF (Radio Link Failure) reports show source cell = border cells

**Parameter Changes & Fixes:**
1. Optimize A3 event threshold (inter-frequency handover):
   - Parameter: a3-Offset
   - Current typical value: 3 dB
   - Recommended change: Reduce to 2 dB for faster handover trigger
   - Risk: Ping-pong handovers if set too low

2. Adjust Time-to-Trigger (TTT):
   - Parameter: timeToTrigger
   - Current typical: 640 ms
   - Recommended change: Reduce to 320 ms for high-mobility areas
   - Recommended change: Increase to 1024 ms for low-mobility/indoor

3. Optimize hysteresis:
   - Parameter: hysteresis
   - Typical value: 2 dB
   - Reduce to 1 dB if handover is triggering too late

4. Enable Conditional Handover (CHO) — Release 16+:
   - Parameter: conditionalHandover enabled
   - UE prepares handover to multiple targets in advance
   - Significantly reduces drops during mobility

5. Check inter-RAT handover to LTE:
   - Parameter: B1/B2 event thresholds for NR-to-LTE fallback
   - If 5G coverage is weak, ensure fast fallback to LTE
   - b1-ThresholdNR and b2-ThresholdLTE values

#### Category C: Congestion / Capacity
**Symptoms:**
- Drop rate increases during busy hours (peaks at certain times)
- High PRB utilization (> 80%) correlated with drops
- PDCCH congestion indicators

**Parameter Changes & Fixes:**
1. Load balancing (MLB):
   - Parameter: cellIndividualOffset per neighbor
   - Shift load from congested cell to less loaded neighbors
   - Recommended: Adjust CIO by +/- 2-4 dB incrementally

2. Carrier aggregation optimization:
   - Enable SCell addition for capable UEs
   - Parameter: sCellAdditionThreshold (RSRP-based)
   - Recommended: Set to -100 dBm to add SCell earlier

3. Adjust scheduling parameters:
   - Parameter: maxMIMOLayers, maxNumberDL-HARQ-Processes
   - Ensure MIMO is fully utilized in congested cells

4. PRB utilization threshold:
   - If PRB utilization > 85%, consider capacity expansion
   - Short term: Enable DSS (Dynamic Spectrum Sharing) with LTE
   - Long term: Add new carrier or split cell

#### Category D: Hardware / Transport Issues
**Symptoms:**
- Sudden spike in drop rate (not gradual)
- All KPIs degrade simultaneously
- VSWR alarms, RRU alarms, or backhaul alerts

**Fixes:**
1. Check VSWR (Voltage Standing Wave Ratio):
   - Normal: < 1.5:1
   - Action if high: Inspect antenna, cables, connectors
   
2. Check fronthaul/backhaul:
   - Packet loss on fronthaul > 0.1% causes drops
   - Latency on fronthaul > 100 μs causes timing issues
   - Action: Work with transport team to verify link quality

3. Check RRU/AAU status:
   - PA (Power Amplifier) degradation causes coverage shrinkage
   - RRU reset/restart may resolve software issues
   - Firmware update may be needed

---

## 2. LOW THROUGHPUT

### 2.1 KPI Definition
- DL Throughput = Total DL Data Volume / Total DL Active Time
- UL Throughput = Total UL Data Volume / Total UL Active Time
- Target: > 100 Mbps DL average for mid-band 5G

### 2.2 Root Causes and Fixes

#### Low CQI / Poor RF Conditions
**Parameter Changes:**
1. Optimize MIMO configuration:
   - Parameter: maxMIMOLayers
   - Ensure 4x4 MIMO or higher is enabled
   - Check rank indicator distribution — if mostly Rank 1, RF is poor

2. Enable 256QAM:
   - DL: Parameter dl-256QAM-Enabled = true
   - UL: Parameter ul-256QAM-Enabled = true
   - Only effective when SINR > 20 dB

3. Adjust link adaptation:
   - Parameter: outerLoopOffset (OLLA offset)
   - If BLER is too high (> 15%), OLLA is being too aggressive
   - If BLER is too low (< 5%), OLLA is too conservative — wasting capacity

4. TDD pattern optimization:
   - Parameter: tdd-UL-DL-ConfigurationCommon
   - Pattern DDDSU vs DDDDDDDSUU affects DL/UL throughput ratio
   - Align with traffic pattern (DL-heavy vs UL-heavy areas)

#### Interference Issues
**Parameter Changes:**
1. Enable IRC (Interference Rejection Combining):
   - Receiver-side feature — usually vendor-specific parameter
   
2. Adjust PCI planning:
   - Check for PCI collision and confusion
   - Parameter: physCellId
   - Reallocate PCIs with proper mod-3 planning for DMRS

3. Remote Interference Management (RIM):
   - For atmospheric ducting interference
   - Parameter: rim-RS enabled
   - Relevant for long-distance TDD interference

---

## 3. HIGH RRC SETUP FAILURE RATE

### 3.1 KPI Definition
- RRC Setup Success Rate = (RRC Setup Complete / RRC Setup Request) × 100
- Target: > 99%

### 3.2 Root Causes and Fixes

#### RACH Congestion
**Parameter Changes:**
1. Increase RACH opportunities:
   - Parameter: prach-ConfigurationIndex
   - Increase RACH slots per frame
   
2. Optimize preamble configuration:
   - Parameter: totalNumberOfRA-Preambles
   - Increase from 52 to 64 if collision rate is high
   
3. Adjust RACH power ramping:
   - Parameter: preambleReceivedTargetPower
   - Parameter: powerRampingStep
   - Set powerRampingStep = 4 dB for faster convergence

#### Uplink Coverage
1. Enable SUL (Supplementary Uplink):
   - Use low-band carrier for uplink coverage
   - Parameter: supplementaryUplink configured

---

## 4. HANDOVER SUCCESS RATE

### 4.1 KPI Definition
- HO Success Rate = (HO Complete / HO Attempt) × 100
- Target: > 98%

### 4.2 Optimization Parameters

| Problem | Parameter | Recommended Change |
|---------|-----------|-------------------|
| Late handover | a3-Offset | Decrease by 1-2 dB |
| Early handover | a3-Offset | Increase by 1-2 dB |
| Ping-pong | timeToTrigger | Increase by 160-320 ms |
| Too slow trigger | timeToTrigger | Decrease by 160-320 ms |
| Missing target | NRT entries | Add missing neighbors |
| Weak target | CIO (cellIndividualOffset) | Adjust per neighbor |
| Inter-RAT failure | B1/B2 thresholds | Tune for smooth LTE fallback |

---

## 5. ENERGY EFFICIENCY OPTIMIZATION

### 5.1 Features to Enable
1. Cell DTX/DRX:
   - Mute transmission when no active users
   - Parameter: cellDTX enabled
   
2. SSB beam reduction during low traffic:
   - Reduce number of SSB beams from 8 to 4 during night hours
   
3. Symbol shutdown:
   - Turn off OFDM symbols not carrying data
   - Typically vendor-specific feature

4. Carrier shutdown:
   - During low traffic, shut down secondary carriers
   - Redirect users to primary carrier
   - Parameter: capacityThreshold for carrier activation

---

## 6. NETWORK SLICING OPTIMIZATION

### 6.1 Slice-Specific KPIs (per S-NSSAI)
- Each slice should be monitored independently
- KPIs per slice: throughput, latency, drop rate, PRB utilization
- Reference: 3GPP TS 28.554 clause 6 (end-to-end KPIs per slice)

### 6.2 Slice SLA Enforcement
1. Dedicated resource allocation:
   - Parameter: rrm-Policy per slice
   - Set minimum PRB ratio guarantee per slice
   - Example: URLLC slice gets 20% PRB reservation

2. QoS flow mapping:
   - 5QI values determine scheduling priority
   - 5QI=1 (Conversational Voice) → highest priority
   - 5QI=9 (Video streaming) → medium priority
   - 5QI=80 (Low-latency data) → URLLC priority

3. Slice admission control:
   - Parameter: maxNumberOfUEs per slice
   - Prevent one slice from starving others

---

## 7. GENERAL OPTIMIZATION WORKFLOW

### Step-by-Step Troubleshooting Process:

1. **Identify**: Which KPI is degraded? Which cells? What time period?
2. **Correlate**: Check related KPIs (e.g., high drops → check RSRP, HO failures, congestion)
3. **Isolate**: Single cell or cluster? Sudden or gradual? All hours or peak only?
4. **Root Cause**: Use the categories above to narrow down (RF, Mobility, Capacity, HW)
5. **Action**: Apply parameter change — always change ONE parameter at a time
6. **Validate**: Monitor for 24-48 hours after change
7. **Document**: Record before/after KPIs for future reference

### Golden Rules:
- Never change more than one parameter at a time
- Always have a rollback plan
- Test in low-traffic period first
- Monitor neighboring cells for side effects
- Keep a change log with timestamps and KPI snapshots

---

## 8. COMMON 5G NR PARAMETERS REFERENCE TABLE

| Parameter | Description | Typical Range | Impact |
|-----------|-------------|---------------|--------|
| ss-PBCH-BlockPower | SSB transmit power | -5 to +23 dBm | Coverage |
| a3-Offset | HO trigger threshold | 1 to 6 dB | Mobility |
| timeToTrigger | HO trigger delay | 0 to 5120 ms | Mobility |
| hysteresis | HO hysteresis | 0 to 15 dB | Mobility |
| p0-NR-PUSCH | UL power control target | -80 to -50 dBm | UL coverage |
| alpha | UL path loss compensation | 0.4 to 1.0 | UL coverage |
| cellIndividualOffset | Cell-specific offset | -24 to +24 dB | Load balancing |
| maxMIMOLayers | Max MIMO layers | 1 to 8 | Throughput |
| prach-ConfigurationIndex | RACH configuration | 0 to 255 | Access |
| preambleReceivedTargetPower | RACH target power | -120 to -80 dBm | Access |

---

*This knowledge base is designed to be used alongside 3GPP specifications (TS 28.552, TS 28.554, TS 38.331, TS 38.214) in a RAG-based AI system for automated network troubleshooting and optimization recommendations.*
