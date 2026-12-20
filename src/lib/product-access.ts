import type { ContestTeamInfo } from "@/types/api/auth";

export const ROOT_ROLE_ID = 1;
export const ADMIN_ROLE_ID = 2;
export const PARTICIPANT_ROLE_ID = 5;

export function isAdminRole(roleId: number | string | undefined) {
  return Number(roleId) === ROOT_ROLE_ID || Number(roleId) === ADMIN_ROLE_ID;
}

export function isParticipantRole(roleId: number | string | undefined) {
  return Number(roleId) === PARTICIPANT_ROLE_ID;
}

export function getLeaderTeams(teams: ContestTeamInfo[]) {
  return teams.filter((team) => team.is_leader === true || Number(team.is_leader) === 1);
}
