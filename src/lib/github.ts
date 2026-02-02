import { Octokit } from "octokit"

export function getOctokit(accessToken: string) {
    return new Octokit({
        auth: accessToken,
    })
}

export async function getUserRepos(accessToken: string) {
    const octokit = getOctokit(accessToken)
    const { data } = await octokit.rest.repos.listForAuthenticatedUser({
        sort: "updated",
        per_page: 100,
    })
    return data
}

export async function getRepoBranches(accessToken: string, owner: string, repo: string) {
    const octokit = getOctokit(accessToken)
    const { data } = await octokit.rest.repos.listBranches({
        owner,
        repo,
    })
    return data
}

export async function getRepoTags(accessToken: string, owner: string, repo: string) {
    const octokit = getOctokit(accessToken)
    const { data } = await octokit.rest.repos.listTags({
        owner,
        repo,
    })
    return data
}
