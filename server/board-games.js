import { chronosMission, chronosEditions, evaluateChronos } from "./chronos.js";
import { connectionMission, connectionEditions, evaluateConnection } from "./connection.js";
import { impostorMission, impostorEditions, evaluateImpostor } from "./impostor.js";
import { prismMission, prismEditions, evaluatePrism } from "./prism.js";
import { islandsMission, islandEditions, evaluateIslands } from "./islands.js";
import { echoMission, echoEditions, evaluateEcho } from "./echo.js";
import { shiftMission, shiftEditions, evaluateShift } from "./shift.js";
import { equilibriumMission, equilibriumEditions, evaluateEquilibrium } from "./equilibrium.js";

const boards = [
  { mission: connectionMission, editions: connectionEditions, evaluate: evaluateConnection },
  { mission: chronosMission, editions: chronosEditions, evaluate: evaluateChronos },
  { mission: impostorMission, editions: impostorEditions, evaluateProposal: evaluateImpostor },
  { mission: prismMission, editions: prismEditions, evaluate: evaluatePrism },
  { mission: islandsMission, editions: islandEditions, evaluate: evaluateIslands },
  { mission: echoMission, editions: echoEditions, evaluate: evaluateEcho },
  { mission: shiftMission, editions: shiftEditions, evaluateProposal: evaluateShift },
  { mission: equilibriumMission, editions: equilibriumEditions, evaluate: evaluateEquilibrium },
];

export const boardMissions = boards.map(board => board.mission);
export const boardGames = new Map(boards.map(board => [board.mission.id, board]));
