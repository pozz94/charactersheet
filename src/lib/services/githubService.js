export class GitHubService {
    static validateToken(token) {
        return fetch('https://api.github.com/user', {
            headers: { 'Authorization': `token ${token}` }
        }).then(res => res.ok);
    }

    static async saveGist(token, characters, gistId = null) {
        const url = gistId ? 
            `https://api.github.com/gists/${gistId}` : 
            'https://api.github.com/gists';

        const response = await fetch(url, {
            method: gistId ? 'PATCH' : 'POST',
            headers: {
                'Authorization': `token ${token}`,
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                description: 'D&D Character Sheets Backup',
                public: false,
                files: {
                    'dnd-characters.json': {
                        content: JSON.stringify(characters, null, 2)
                    }
                }
            })
        });

        if (!response.ok) throw new Error('Failed to save gist');
        return response.json();
    }

    static async loadGist(token, gistId) {
        const response = await fetch(`https://api.github.com/gists/${gistId}`, {
            headers: { 'Authorization': `token ${token}` }
        });

        if (!response.ok) throw new Error('Failed to load gist');
        const gist = await response.json();
        return JSON.parse(gist.files['dnd-characters.json'].content);
    }
}